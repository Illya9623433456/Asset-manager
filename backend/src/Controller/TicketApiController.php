<?php
declare(strict_types=1);

namespace App\Controller;

use App\Dto\CreateTicketDto;
use App\Dto\AddTicketMessageDto;
use App\Dto\UpdateTicketStatusDto;
use App\Entity\Ticket;
use App\Repository\TicketRepository;
use App\Service\TicketService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Serializer\SerializerInterface;
use InvalidArgumentException;

#[Route('/api/tickets', name: 'api_tickets_')]
#[IsGranted('ROLE_USER')]
class TicketApiController extends AbstractController
{
    public function __construct(
        private readonly TicketService $ticketService,
        private readonly SerializerInterface $serializer
    ) {}
    #[Route('/statistics', name: 'statistics', methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function getStatistics(TicketRepository $ticketRepository): JsonResponse
    {
        $stats = $ticketRepository->getTicketStatistics();
        $formattedStats = array_map(function($stat) {
            return [
                'name' => $stat['name'],
                'value' => (int) $stat['value']
            ];
        }, $stats);
        return $this->json($formattedStats);
    }

    #[Route('', name: 'create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        /** @var CreateTicketDto $dto */
        $dto = $this->serializer->deserialize(
            $request->getContent(), 
            CreateTicketDto::class, 
            'json'
        );
        $ticket = $this->ticketService->createTicket($dto, $this->getUser());
        return $this->json([
            'status' => 'success',
            'ticket_id' => $ticket->getId()
        ], 201);
    }

    #[Route('', name: 'list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $tickets = $this->ticketService->getAllTickets();
        $data = array_map(fn(Ticket $ticket) => [
            'id' => $ticket->getId(),
            'subject' => $ticket->getSubject(),
            'status' => $ticket->getStatus(),
            'createdAt' => $ticket->getCreatedAt()?->format('Y-m-d H:i:s'),
            'employee_id' => $ticket->getEmployee()?->getId(), 
            'employee_name' => $ticket->getEmployee() ? trim($ticket->getEmployee()->getFirstName() . ' ' . $ticket->getEmployee()->getLastName()) : 'Nieznany',
            'asset_id' => $ticket->getAsset()?->getId(),
            'asset_name' => $ticket->getAsset() ? $ticket->getAsset()->getName() : null,
        ], $tickets);
        return $this->json($data);
    }

    // --- ZABEZPIECZENIE <\d+> DODANE DO DYNAMICZNYCH TRAS ---
    #[Route('/{id<\d+>}', name: 'show', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $ticket = $this->ticketService->getTicket($id);
        if (!$ticket) {
            return $this->json(['error' => 'Nie znaleziono zgłoszenia'], 404);
        }
        $messages = array_map(fn($msg) => [
            'id' => $msg->getId(),
            'content' => $msg->getContent(),
            'sender_id' => $msg->getSender()?->getId(),
            'sender_name' => trim($msg->getSender()?->getFirstName() . ' ' . $msg->getSender()?->getLastName()),
            'createdAt' => $msg->getCreatedAt()?->format('Y-m-d H:i:s')
        ], $ticket->getMessages()->toArray());
        return $this->json([
            'id' => $ticket->getId(),
            'subject' => $ticket->getSubject(),
            'status' => $ticket->getStatus(),
            'createdAt' => $ticket->getCreatedAt()?->format('Y-m-d H:i:s'),
            'employee_id' => $ticket->getEmployee()?->getId(),
            'employee_name' => $ticket->getEmployee() ? trim($ticket->getEmployee()->getFirstName() . ' ' . $ticket->getEmployee()->getLastName()) : 'Nieznany',
            'asset_id' => $ticket->getAsset()?->getId(),
            'asset_name' => $ticket->getAsset() ? $ticket->getAsset()->getName() : null,
            'messages' => $messages
        ]);
    }

    #[Route('/messages/{msgId<\d+>}', name: 'edit_message', methods: ['PATCH'])]
    public function editMessage(int $msgId, Request $request, \App\Repository\TicketMessageRepository $msgRepo, \Doctrine\ORM\EntityManagerInterface $em): JsonResponse
    {
        $message = $msgRepo->find($msgId);
        /** @var \App\Entity\Employee $user */
        $user = $this->getUser();
        if (!$message || $message->getSender() !== $user) {
            return $this->json(['error' => 'Brak uprawnień lub wiadomości'], 403);
        }
        $data = json_decode($request->getContent(), true);
        $message->setContent($data['content']);
        $em->flush();
        return $this->json(['status' => 'success']);
    }

    #[Route('/messages/{msgId<\d+>}', name: 'delete_message', methods: ['DELETE'])]
    public function deleteMessage(int $msgId, \App\Repository\TicketMessageRepository $msgRepo, \Doctrine\ORM\EntityManagerInterface $em): JsonResponse
    {
        $message = $msgRepo->find($msgId);
        /** @var \App\Entity\Employee $user */
        $user = $this->getUser();
        if (!$message || $message->getSender() !== $user) {
            return $this->json(['error' => 'Brak uprawnień lub wiadomości'], 403);
        }        
        $em->remove($message);
        $em->flush();
        return $this->json(['status' => 'success']);
    }

    #[Route('/{id<\d+>}/messages', name: 'add_message', methods: ['POST'])]
    public function addMessage(int $id, Request $request): JsonResponse
    {
        /** @var AddTicketMessageDto $dto */
        $dto = $this->serializer->deserialize(
            $request->getContent(), 
            AddTicketMessageDto::class, 
            'json'
        );
        $message = $this->ticketService->addMessage($id, $dto, $this->getUser());
        if (!$message) {
            return $this->json(['error' => 'Nie znaleziono zgłoszenia'], 404);
        }
        return $this->json([
            'status' => 'success',
            'message_id' => $message->getId()
        ], 201);
    }

    #[Route('/{id<\d+>}/status', name: 'update_status', methods: ['PATCH'])]
    public function updateStatus(int $id, Request $request): JsonResponse
    {
        /** @var UpdateTicketStatusDto $dto */
        $dto = $this->serializer->deserialize(
            $request->getContent(), 
            UpdateTicketStatusDto::class, 
            'json'
        );
        try {
            $ticket = $this->ticketService->updateStatus($id, $dto->status);
        } catch (InvalidArgumentException $e) {
            return $this->json(['error' => $e->getMessage()], 400);
        }
        if (!$ticket) {
            return $this->json(['error' => 'Nie znaleziono zgłoszenia'], 404);
        }
        return $this->json([
            'status' => 'success',
            'message' => 'Status zmieniony na: ' . $ticket->getStatus()
        ]);
    }
}