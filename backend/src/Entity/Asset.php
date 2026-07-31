<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\AssetRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: AssetRepository::class)]
class Asset
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    private string $name;

    #[ORM\Column(length: 255)]
    private string $type;

    #[ORM\Column(length: 255)]
    private string $status;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $warrantyExpiryDate = null;

    #[ORM\ManyToOne(inversedBy: 'assets')]
    private ?Employee $employee = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $deletedAt = null;

    /**
     * @var Collection<int, AssetHistory>
     */
    #[ORM\OneToMany(targetEntity: AssetHistory::class, mappedBy: 'asset', cascade: ['remove'])]
    private Collection $history;

    /**
     * @var Collection<int, Ticket>
     */
    #[ORM\OneToMany(targetEntity: Ticket::class, mappedBy: 'asset')]
    private Collection $tickets;

    public function __construct(
        string $name,
        string $type,
        string $status = 'dostępny',
        ?\DateTime $warrantyExpiryDate = null
    ) {
        $this->name = $name;
        $this->type = $type;
        $this->status = $status;
        $this->warrantyExpiryDate = $warrantyExpiryDate;
        $this->history = new ArrayCollection();
        $this->tickets = new ArrayCollection();
    }

    public function updateDetails(string $name, string $type, string $status): void
    {
        $this->name = $name;
        $this->type = $type;
        $this->status = $status;
    }

    public function markAsDeleted(): void
    {
        $this->employee = null;
        $this->deletedAt = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getType(): string
    {
        return $this->type;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): self
    {
        $this->status = $status;
        return $this;
    }

    public function getWarrantyExpiryDate(): ?\DateTime
    {
        return $this->warrantyExpiryDate;
    }

    public function getEmployee(): ?Employee
    {
        return $this->employee;
    }

    public function setEmployee(?Employee $employee): self
    {
        $this->employee = $employee;
        return $this;
    }

    public function getDeletedAt(): ?\DateTime
    {
        return $this->deletedAt;
    }

    public function getHistory(): Collection
    {
        return $this->history;
    }

    public function addHistory(AssetHistory $history): self
    {
        if (!$this->history->contains($history)) {
            $this->history->add($history);
        }
        return $this;
    }

    public function setDeletedAt(?\DateTime $deletedAt): self
    {
        $this->deletedAt = $deletedAt;
        return $this;
    }

    /**
     * @return Collection<int, Ticket>
     */
    public function getTickets(): Collection
    {
        return $this->tickets;
    }

    public function addTicket(Ticket $ticket): static
    {
        if (!$this->tickets->contains($ticket)) {
            $this->tickets->add($ticket);
            $ticket->setAsset($this);
        }
        return $this;
    }

    public function removeTicket(Ticket $ticket): static
    {
        if ($this->tickets->removeElement($ticket)) {
            if ($ticket->getAsset() === $this) {
                $ticket->setAsset(null);
            }
        }
        return $this;
    }
}