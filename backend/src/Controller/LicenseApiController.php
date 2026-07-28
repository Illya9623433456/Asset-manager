<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\License;
use App\Repository\LicenseRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/licenses', name: 'api_licenses_')]
#[IsGranted('ROLE_USER')] 
class LicenseApiController extends AbstractController
{
    public function __construct(
        private readonly LicenseRepository $licenseRepository
    ) {}

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $licenses = $this->licenseRepository->findBy(['deletedAt' => null]);
        $data = [];
        foreach ($licenses as $license) {
            $data[] = [
                'id' => $license->getId(),
                'softwareName' => $license->getSoftwareName(),
                'licenseKey' => $license->getLicenseKey(),
                'expiryDate' => $license->getExpiryDate() ? $license->getExpiryDate()->format('Y-m-d') : null,
                'employee' => $license->getEmployee() ? [
                    'id' => $license->getEmployee()->getId(),
                    'firstName' => $license->getEmployee()->getFirstName(),
                    'lastName' => $license->getEmployee()->getLastname()
                ] : null
            ];
        }

        return new JsonResponse($data);
    }

    #[Route('/{id}', name: 'save_with_id', methods: ['POST', 'PUT'])]
    #[Route('', name: 'save', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function save(?int $id, Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $licenseId = $id ?? $data['id'] ?? null;
        if (empty($data['softwareName']) || empty($data['licenseKey'])) {
            return new JsonResponse(['error' => 'Brakujące wymagane pola licencji!'], 400);
        }
        $expiryDate = !empty($data['expiryDate']) ? new \DateTime($data['expiryDate']) : null;
        if ($licenseId) {
            $license = $this->licenseRepository->find($licenseId);
            if (!$license || $license->getDeletedAt() !== null) {
                return new JsonResponse(['error' => 'Nie znaleziono licencji do edycji!'], 404);
            }
            $license->updateDetails($data['softwareName'], $data['licenseKey'], $expiryDate);
            $message = 'Licencja zaktualizowana!';
            $status = 200;
        } else {
            $license = new License($data['softwareName'], $data['licenseKey'], $expiryDate);
            $message = 'Nowa licencja została zarejestrowana!';
            $status = 201;
        }
        $this->licenseRepository->save($license, true);
        return new JsonResponse(['success' => true, 'message' => $message], $status);
    }

    #[Route('/{id}', name: 'delete', methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(int $id): JsonResponse
    {
        $license = $this->licenseRepository->find($id);
        if (!$license || $license->getDeletedAt() !== null) {
            return new JsonResponse(['error' => 'Nie znaleziono licencji!'], 404);
        }
        $license->markAsDeleted();
        $this->licenseRepository->save($license, true);
        return new JsonResponse(['success' => true, 'message' => 'Licencja została pomyślnie usunięta (Soft Delete)!']);
    }
}