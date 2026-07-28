<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Employee;
use App\Repository\EmployeeRepository;
use App\Repository\AssetRepository;
use App\Repository\LicenseRepository;
use App\Repository\SkillRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/employees', name: 'api_employees_')]
#[IsGranted('ROLE_USER')] 
class EmployeeApiController extends AbstractController
{
    public function __construct(
        private readonly EmployeeRepository $employeeRepository,
        private readonly AssetRepository $assetRepository,
        private readonly LicenseRepository $licenseRepository,
        private readonly SkillRepository $skillRepository,
        private readonly UserPasswordHasherInterface $passwordHasher
    ) {}

    #[Route('', name: 'list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $employees = $this->employeeRepository->findBy(['deletedAt' => null]);
        $data = [];

        foreach ($employees as $emp) {
            $assets = [];
            foreach ($emp->getAssets() as $asset) {
                if ($asset->getDeletedAt() !== null) continue;
                $assets[] = [
                    'id' => $asset->getId(),
                    'name' => $asset->getName(),
                    'status' => $asset->getStatus(),
                ];
            }

            $licenses = [];
            foreach ($emp->getLicenses() as $license) {
                if ($license->getDeletedAt() !== null) continue;
                $licenses[] = [
                    'id' => $license->getId(),
                    'softwareName' => $license->getSoftwareName(),
                    'expiryDate' => $license->getExpiryDate() ? $license->getExpiryDate()->format('Y-m-d') : 'Bezterminowa',
                ];
            }

            $skills = [];
            foreach ($emp->getSkills() as $skill) {
                $skills[] = ['id' => $skill->getId(), 'name' => $skill->getName()];
            }

            $data[] = [
                'id' => $emp->getId(),
                'firstName' => $emp->getFirstName(),
                'lastName' => $emp->getLastname(),
                'email' => $emp->getEmail(),
                'roles' => $emp->getRoles(),
                'assets' => $assets,
                'licenses' => $licenses,
                'skills' => $skills
            ];
        }

        return new JsonResponse($data);
    }

    #[Route('/assets/available', name: 'available_assets', methods: ['GET'])]
    public function availableAssets(): JsonResponse
    {
        $assets = $this->assetRepository->createQueryBuilder('a')
            ->andWhere('a.employee IS NULL')
            ->andWhere('a.deletedAt IS NULL')
            ->getQuery()->getResult();

        $data = [];
        foreach ($assets as $asset) {
            $data[] = ['id' => $asset->getId(), 'name' => $asset->getName(), 'status' => $asset->getStatus()];
        }
        return new JsonResponse($data);
    }

    #[Route('/licenses/available', name: 'available_licenses', methods: ['GET'])]
    public function availableLicenses(): JsonResponse
    {
        $licenses = $this->licenseRepository->createQueryBuilder('l')
            ->andWhere('l.employee IS NULL')
            ->andWhere('l.deletedAt IS NULL')
            ->getQuery()->getResult();

        $data = [];
        foreach ($licenses as $license) {
            $data[] = [
                'id' => $license->getId(),
                'softwareName' => $license->getSoftwareName(),
                'expiryDate' => $license->getExpiryDate() ? $license->getExpiryDate()->format('Y-m-d') : 'Bezterminowa'
            ];
        }
        return new JsonResponse($data);
    }

    #[Route('', name: 'create', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function create(Request $request): JsonResponse 
    {
        $data = json_decode($request->getContent(), true);

        if (empty($data['firstName']) || empty($data['lastName']) || empty($data['email']) || empty($data['password'])) {
            return new JsonResponse(['error' => 'Brakujące wymagane pola!'], 400);
        }

        $dummyForHash = new Employee($data['firstName'], $data['lastName'], $data['email'], '');
        $hashedPassword = $this->passwordHasher->hashPassword($dummyForHash, $data['password']);

        $employee = new Employee(
            $data['firstName'],
            $data['lastName'],
            $data['email'],
            $hashedPassword,
            $data['roles'] ?? ['ROLE_USER']
        );

        if (!empty($data['skills']) && is_array($data['skills'])) {
            foreach ($data['skills'] as $skillId) {
                $skill = $this->skillRepository->find($skillId);
                if ($skill) $employee->addSkill($skill);
            }
        }

        if (!empty($data['assets']) && is_array($data['assets'])) {
            foreach ($data['assets'] as $assetId) {
                $asset = $this->assetRepository->find($assetId);
                if ($asset && $asset->getDeletedAt() === null) {
                    $employee->assignAsset($asset);
                }
            }
        }

        if (!empty($data['licenses']) && is_array($data['licenses'])) {
            foreach ($data['licenses'] as $licenseId) {
                $license = $this->licenseRepository->find($licenseId);
                if ($license && $license->getDeletedAt() === null) {
                    $license->setEmployee($employee);
                }
            }
        }
        $this->employeeRepository->save($employee, true);
        return new JsonResponse(['success' => true, 'message' => 'Pracownik został dodany!'], 201);
    }

    #[Route('/{id}', name: 'update', methods: ['POST', 'PUT'])]
    #[IsGranted('ROLE_ADMIN')]
    public function update(int $id, Request $request): JsonResponse 
    {
        $employee = $this->employeeRepository->find($id);
        if (!$employee || $employee->getDeletedAt() !== null) {
            return new JsonResponse(['error' => 'Nie znaleziono pracownika!'], 404);
        }
        $data = json_decode($request->getContent(), true);
        $employee->updateProfile(
            $data['firstName'] ?? $employee->getFirstName(),
            $data['lastName'] ?? $employee->getLastname(),
            $data['email'] ?? $employee->getEmail(),
            $data['roles'] ?? $employee->getRoles()
        );

        if (!empty($data['password'])) {
            $hashedPassword = $this->passwordHasher->hashPassword($employee, $data['password']);
            $employee->changePassword($hashedPassword);
        }

        if (isset($data['skills']) && is_array($data['skills'])) {
            foreach ($employee->getSkills() as $skill) {
                $employee->removeSkill($skill);
            }
            foreach ($data['skills'] as $skillId) {
                $skill = $this->skillRepository->find($skillId);
                if ($skill) $employee->addSkill($skill);
            }
        }

        $incomingAssetIds = isset($data['assets']) && is_array($data['assets']) ? $data['assets'] : [];
        foreach ($employee->getAssets() as $currentAsset) {
            if (!in_array($currentAsset->getId(), $incomingAssetIds)) {
                $employee->unassignAsset($currentAsset);
            }
        }
        foreach ($incomingAssetIds as $assetId) {
            $asset = $this->assetRepository->find($assetId);
            if ($asset && $asset->getEmployee() !== $employee && $asset->getDeletedAt() === null) {
                $employee->assignAsset($asset);
            }
        }

        $incomingLicenseIds = isset($data['licenses']) && is_array($data['licenses']) ? $data['licenses'] : [];
        foreach ($employee->getLicenses() as $currentLicense) {
            if (!in_array($currentLicense->getId(), $incomingLicenseIds)) {
                $currentLicense->setEmployee(null);
            }
        }
        foreach ($incomingLicenseIds as $licenseId) {
            $license = $this->licenseRepository->find($licenseId);
            if ($license && $license->getDeletedAt() === null) {
                $license->setEmployee($employee);
            }
        }
        $this->employeeRepository->save($employee, true);
        return new JsonResponse(['success' => true, 'message' => 'Dane pracownika zaktualizowane!']);
    }

    #[Route('/{id}', name: 'delete', methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(int $id): JsonResponse
    {
        $employee = $this->employeeRepository->find($id);
        if (!$employee || $employee->getDeletedAt() !== null) {
            return new JsonResponse(['error' => 'Nie znaleziono pracownika!'], 404);
        }

        $employee->markAsDeleted();
        $this->employeeRepository->save($employee, true);

        return new JsonResponse(['success' => true, 'message' => 'Pracownik usunięty z systemu!']);
    }

    #[Route('/{id}/asset-history', name: 'asset_history', methods: ['GET'])]
    public function getEmployeeAssetHistory(int $id): JsonResponse 
    {
        $employee = $this->employeeRepository->find($id);
        if (!$employee) {
            return new JsonResponse(['error' => 'Nie znaleziono pracownika!'], 404);
        }

        $assets = $this->employeeRepository->findEmployeeAssetHistory($employee);

        $history = [];
        foreach ($assets as $asset) {
            $history[] = [
                'id' => $asset->getId(),
                'name' => $asset->getName(),
                'status' => $asset->getDeletedAt() ? 'Zutylizowany / Usunięty' : ($asset->getStatus() ?? 'W użyciu'),
                'isCurrentlyAssigned' => $asset->getDeletedAt() === null,
            ];
        }

        return new JsonResponse([
            'employee' => $employee->getFirstName() . ' ' . $employee->getLastname(),
            'assetsHistory' => $history
        ]);
    }
}