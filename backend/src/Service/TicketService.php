<?php
declare(strict_types=1);

namespace App\Service;

use App\Dto\CreateTicketDto;
use App\Dto\AddTicketMessageDto;
use App\Entity\Employee;
use App\Entity\Ticket;
use App\Entity\TicketMessage;
use App\Repository\AssetRepository;
use App\Repository\TicketRepository;
use Doctrine\ORM\EntityManagerInterface;
use DateTimeImmutable;
use InvalidArgumentException;

class TicketService
{
    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly AssetRepository $assetRepository,
        private readonly TicketRepository $ticketRepository
    ) {}

    public function createTicket(CreateTicketDto $dto, Employee $user): Ticket
    {
        $ticket = new Ticket();
        $ticket->setSubject($dto->subject);
        $ticket->setStatus('Nowy');
        $ticket->setCreatedAt(new DateTimeImmutable());
        $ticket->setEmployee($user);
        if ($dto->assetId !== null) {
            $asset = $this->assetRepository->find($dto->assetId);
            if ($asset !== null) {
                $ticket->setAsset($asset);
            }
        }
        $message = new TicketMessage();
        $message->setContent($dto->content);
        $message->setSender($user);
        $message->setCreatedAt(new DateTimeImmutable());
        $ticket->addMessage($message);
        $this->entityManager->persist($ticket);
        $this->entityManager->flush();
        return $ticket;
    }

    /**
     * @return Ticket[]
     */
    public function getAllTickets(): array
    {
        return $this->ticketRepository->findAllOrderedByDate();
    }

    public function getTicket(int $id): ?Ticket
    {
        return $this->ticketRepository->find($id);
    }

    public function addMessage(int $ticketId, AddTicketMessageDto $dto, Employee $user): ?TicketMessage
    {
        $ticket = $this->ticketRepository->find($ticketId);
        if (!$ticket) {
            return null;
        }
        $message = new TicketMessage();
        $message->setContent($dto->content);
        $message->setSender($user);
        $message->setCreatedAt(new DateTimeImmutable());
        $ticket->addMessage($message);
        $this->entityManager->flush();
        return $message;
    }

    public function updateStatus(int $id, string $newStatus): ?Ticket
    {
        $ticket = $this->ticketRepository->find($id);
        if (!$ticket) {
            return null;
        }
        $allowedStatuses = ['Nowy', 'W procesie', 'Rozwiązany', 'Zamknięty'];
        if (!in_array($newStatus, $allowedStatuses, true)) {
            throw new InvalidArgumentException('Nieprawidłowy status. Dozwolone to: Nowy, W procesie, Rozwiązany, Zamknięty.');
        }
        $ticket->setStatus($newStatus);
        $this->entityManager->flush();
        return $ticket;
    }
}