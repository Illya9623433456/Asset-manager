<?php

declare(strict_types=1);

namespace App\Controller;

use App\Repository\EmployeeRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;

class LoginApiController extends AbstractController
{
    public function __construct(
        private readonly EmployeeRepository $employeeRepository,
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly TokenStorageInterface $tokenStorage,
        private readonly EntityManagerInterface $entityManager,
        private readonly MailerInterface $mailer
    ) {}

    #[Route('/api/login', name: 'api_login', methods: ['POST'])]
    public function login(Request $request): JsonResponse
    {
        if ($request->headers->get('Origin') !== 'http://localhost:5173') {
            return new JsonResponse(['error' => 'Nieautoryzowane źródło logowania!'], 403);
        }

        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';

        if (empty($email) || empty($password)) {
            return new JsonResponse(['error' => 'Podaj e-mail i hasło!'], 400);
        }

        $employee = $this->employeeRepository->findOneBy(['email' => $email]);

        if (!$employee || $employee->getDeletedAt() !== null || !$this->passwordHasher->isPasswordValid($employee, $password)) {
            return new JsonResponse(['error' => 'Błędny e-mail lub hasło.'], 401);
        }
        $mfaCode = sprintf('%06d', random_int(0, 999999));
        $employee->setMfaCode($mfaCode);
        $employee->setMfaExpiresAt((new \DateTime())->modify('+10 minutes'));
        $employee->setMfaAttempts(0);
        $this->entityManager->flush();
        $emailMessage = (new Email())
            ->from('no-reply@assetmanager.local')
            ->to($employee->getEmail())
            ->subject('Twój kod weryfikacyjny MFA - Asset Manager')
            ->html("<p>Cześć <strong>{$employee->getFirstName()}</strong>!</p><p>Twój kod logowania to: <h2 style='color:#0284c7;'>{$mfaCode}</h2></p><p>Kod jest ważny przez 10 minut.</p>");

        try {
            $this->mailer->send($emailMessage);
        } catch (\Exception $e) {}
        $request->getSession()->set('mfa_email', $employee->getEmail());
        return new JsonResponse([
            'status' => 'mfa_required',
            'message' => 'Kod MFA został wysłany na Twój adres e-mail.',
            'email' => $employee->getEmail()
        ]);
    }

    #[Route('/api/login/mfa', name: 'api_login_mfa', methods: ['POST'])]
    public function verifyMfa(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? $request->getSession()->get('mfa_email');
        $code = trim($data['code'] ?? '');

        if (!$email || !$code) {
            return new JsonResponse(['error' => 'Nieprawidłowe żądanie.'], 400);
        }

        $employee = $this->employeeRepository->findOneBy(['email' => $email]);

        if (!$employee) {
            return new JsonResponse(['error' => 'Nie znaleziono użytkownika.'], 404);
        }

        if ($employee->getMfaAttempts() >= 3) {
            $employee->clearMfaData();
            $this->entityManager->flush();
            return new JsonResponse(['error' => 'Przekroczono limit prób. Wygeneruj nowy kod.'], 422);
        }

        if (!$employee->getMfaExpiresAt() || $employee->getMfaExpiresAt() < new \DateTime()) {
            return new JsonResponse(['error' => 'Kod MFA wygasł. Wyślij kod ponownie.'], 400);
        }

        if ($employee->getMfaCode() !== $code) {
            $employee->incrementMfaAttempts();
            $this->entityManager->flush();
            $remaining = 3 - $employee->getMfaAttempts();
            return new JsonResponse(['error' => "Błędny kod MFA. Pozostałe próby: {$remaining}"], 400);
        }

        $token = new UsernamePasswordToken($employee, 'main', $employee->getRoles());
        $this->tokenStorage->setToken($token);

        $session = $request->getSession();
        $session->set('_security_main', serialize($token));
        $session->set('user_id', $employee->getId());
        $session->set('user_roles', $employee->getRoles());

        $csrfToken = bin2hex(random_bytes(32));
        $session->set('csrf_token', $csrfToken);

        $employee->clearMfaData();
        $this->entityManager->flush();

        $assets = [];
        foreach ($employee->getAssets() as $asset) {
            if ($asset->getDeletedAt() !== null) continue;
            $assets[] = [
                'id' => $asset->getId(),
                'name' => $asset->getName(),
                'status' => $asset->getStatus()
            ];
        }

        $licenses = [];
        foreach ($employee->getLicenses() as $license) {
            if ($license->getDeletedAt() !== null) continue;
            $licenses[] = [
                'id' => $license->getId(),
                'softwareName' => $license->getSoftwareName(),
                'expiryDate' => $license->getExpiryDate() ? $license->getExpiryDate()->format('Y-m-d') : 'Bezterminowa'
            ];
        }

        $skills = [];
        foreach ($employee->getSkills() as $skill) {
            $skills[] = [
                'id' => $skill->getId(),
                'name' => $skill->getName()
            ];
        }

        return new JsonResponse([
            'success' => true,
            'csrfToken' => $csrfToken, 
            'user' => [
                'id' => $employee->getId(),
                'firstName' => $employee->getFirstName(),
                'lastName' => $employee->getLastname(),
                'email' => $employee->getEmail(),
                'roles' => $employee->getRoles(),
                'assets' => $assets,
                'licenses' => $licenses,
                'skills' => $skills
            ]
        ]);
    }

    #[Route('/api/login/mfa/resend', name: 'api_login_mfa_resend', methods: ['POST'])]
    public function resendMfa(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? $request->getSession()->get('mfa_email');

        $employee = $this->employeeRepository->findOneBy(['email' => $email]);
        if (!$employee) {
            return new JsonResponse(['error' => 'Użytkownik nie istnieje.'], 400);
        }

        $mfaCode = sprintf('%06d', random_int(0, 999999));
        $employee->setMfaCode($mfaCode);
        $employee->setMfaExpiresAt((new \DateTime())->modify('+10 minutes'));
        $employee->setMfaAttempts(0);

        $this->entityManager->flush();

        $emailMessage = (new Email())
            ->from('no-reply@assetmanager.local')
            ->to($employee->getEmail())
            ->subject('Nowy kod weryfikacyjny MFA - Asset Manager')
            ->html("<p>Twój nowy kod MFA to: <h2 style='color:#0284c7;'>{$mfaCode}</h2></p>");

        $this->mailer->send($emailMessage);

        return new JsonResponse(['message' => 'Nowy kod został wysłany.']);
    }
}