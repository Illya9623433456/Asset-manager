<?php

declare(strict_types=1);

namespace App\Controller;

use App\Repository\AssetHistoryRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/asset-history', name: 'api_asset_history_')]
#[IsGranted('ROLE_USER')] 
class AssetHistoryApiController extends AbstractController
{
    public function __construct(
        private readonly AssetHistoryRepository $assetHistoryRepository
    ) {}

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $historyEntries = $this->assetHistoryRepository->findAllWithDetails();
        $history = [];
        
        foreach ($historyEntries as $entry) {
            $asset = $entry->getAsset();
            $employee = $entry->getEmployee();
            $isDeleted = $asset->getDeletedAt() !== null;
            if ($isDeleted) {
                $status = 'Usunięty / Zutylizowany';
            } elseif ($entry->getReturnedAt() !== null) {
                $status = 'Zwrócony do magazynu';
            } elseif ($employee) {
                if ($asset->getEmployee() === null) {
                    $status = 'Zwrócony do magazynu';
                } else {
                    $status = $asset->getStatus() ?? 'W użyciu';
                }
            } else {
                $status = 'Wolny w magazynie';
            }
            
            $history[] = [
                'id' => $entry->getId(),
                'assetId' => $asset->getId(), 
                'assetName' => $asset->getName(),
                'employeeName' => $employee ? ($employee->getFirstName() . ' ' . $employee->getLastname()) : 'Nieprzypisany',
                'assignedAt' => $entry->getAssignedAt()->format('Y-m-d H:i'),
                'returnedAt' => $entry->getReturnedAt() ? $entry->getReturnedAt()->format('Y-m-d H:i') : null,
                'status' => $status,
                'isDeleted' => $isDeleted
            ];
        }
        return new JsonResponse($history);
    }

    #[Route('/history/{id}', name: 'delete_history_entry', methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function deleteHistoryEntry(int $id, \Doctrine\ORM\EntityManagerInterface $em): JsonResponse
    {
        $history = $em->getRepository(\App\Entity\AssetHistory::class)->find($id);
        if (!$history) {
            return new JsonResponse(['error' => 'Nie znaleziono wpisu w historii!'], 404);
        }
        $em->remove($history);
        $em->flush();
        return new JsonResponse(['success' => true, 'message' => 'Martwy wpis został usunięty z historii.']);
    }
}