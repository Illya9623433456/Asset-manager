<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Asset;
use App\Repository\AssetRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/assets', name: 'api_assets_')]
#[IsGranted('ROLE_USER')] 
class AssetApiController extends AbstractController
{
    public function __construct(
        private readonly AssetRepository $assetRepository
    ) {}

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $assets = $this->assetRepository->findBy(['deletedAt' => null]);
        $data = [];
        foreach ($assets as $asset) {
            $data[] = [
                'id' => $asset->getId(),
                'name' => $asset->getName(),
                'type' => $asset->getType(),
                'status' => $asset->getStatus(),
                'employee' => $asset->getEmployee() ? [
                    'id' => $asset->getEmployee()->getId(),
                    'firstName' => $asset->getEmployee()->getFirstName(),
                    'lastName' => $asset->getEmployee()->getLastname(),
                    'email' => $asset->getEmployee()->getEmail()
                ] : null
            ];
        }
        return new JsonResponse($data);
    }

    #[Route('/qr/{id}', name: 'qr_details', methods: ['GET'])]
    public function getQrDetails(int $id): JsonResponse
    {
        $asset = $this->assetRepository->find($id);

        if (!$asset || $asset->getDeletedAt() !== null) {
            return new JsonResponse(['error' => 'Nie znaleziono urządzenia!'], 404);
        }

        $user = $this->getUser();
        $roles = $user ? $user->getRoles() : [];
        $isAdmin = in_array('ROLE_ADMIN', $roles, true);
        $isAssignedToUser = $asset->getEmployee() && $asset->getEmployee()->getEmail() === $user->getUserIdentifier();

        if (!$isAdmin && !$isAssignedToUser) {
            return new JsonResponse([
                'error' => 'Brak uprawnień do przeglądania szczegółów tego urządzenia!'
            ], 403);
        }

        return new JsonResponse([
            'id' => $asset->getId(),
            'name' => $asset->getName(),
            'type' => $asset->getType(),
            'status' => $asset->getStatus(),
            'employee' => $asset->getEmployee() ? [
                'id' => $asset->getEmployee()->getId(),
                'firstName' => $asset->getEmployee()->getFirstName(),
                'lastName' => $asset->getEmployee()->getLastname(),
                'email' => $asset->getEmployee()->getEmail()
            ] : null
        ]);
    }

    #[Route('/{id}', name: 'save_with_id', methods: ['POST', 'PUT'])]
    #[Route('', name: 'save', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function save(?int $id, Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $assetId = $id ?? $data['id'] ?? null;
        if (empty($data['name']) || empty($data['type'])) {
            return new JsonResponse(['error' => 'Brak nazwy lub typu sprzętu!'], 400);
        }
        $statusName = $data['status'] ?? 'dostępny';
        if ($assetId) {
            $asset = $this->assetRepository->find($assetId);
            if (!$asset || $asset->getDeletedAt() !== null) {
                return new JsonResponse(['error' => 'Nie znaleziono sprzętu do edycji!'], 404);
            }
            $asset->updateDetails($data['name'], $data['type'], $statusName);
            $message = 'Sprzęt zaktualizowany!';
            $status = 200;
        } else {
            $asset = new Asset($data['name'], $data['type'], $statusName);
            $message = 'Sprzęt został dodany do bazy!';
            $status = 201;
        }
        $this->assetRepository->save($asset, true);
        return new JsonResponse(['success' => true, 'message' => $message], $status);
    }

    #[Route('/{id}', name: 'delete', methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(int $id): JsonResponse
    {
        $asset = $this->assetRepository->find($id);
        if (!$asset || $asset->getDeletedAt() !== null) {
            return new JsonResponse(['error' => 'Nie znaleziono sprzętu!'], 404);
        }
        $asset->markAsDeleted();
        $this->assetRepository->save($asset, true);
        return new JsonResponse(['success' => true, 'message' => 'Sprzęt został pomyślnie usunięty (Soft Delete)!']);
    }

    #[Route('/{id}/restore', name: 'restore', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function restore(int $id): JsonResponse
    {
        $asset = $this->assetRepository->find($id);
        if (!$asset) {
            return new JsonResponse(['error' => 'Nie znaleziono sprzętu w bazie!'], 404);
        }
        if (method_exists($asset, 'setDeletedAt')) {
            $asset->setDeletedAt(null);
        }
        if (method_exists($asset, 'setStatus')) {
            $asset->setStatus('dostępny');
        } elseif (method_exists($asset, 'updateDetails')) {
            $asset->updateDetails($asset->getName(), $asset->getType(), 'dostępny');
        }
        if (method_exists($asset, 'setEmployee')) {
            $asset->setEmployee(null);
        }
        $this->assetRepository->save($asset, true);
        return new JsonResponse(['success' => true, 'message' => 'Sprzęt został pomyślnie przywrócony do magazynu!']);
    }   
}