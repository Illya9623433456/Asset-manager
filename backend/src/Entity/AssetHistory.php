<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\AssetHistoryRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: AssetHistoryRepository::class)]
#[ORM\Table(name: 'asset_history')]
class AssetHistory
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Asset::class, inversedBy: 'history')]
    #[ORM\JoinColumn(nullable: false)]
    private Asset $asset;

    #[ORM\ManyToOne(targetEntity: Employee::class, inversedBy: 'assetHistories')]
    #[ORM\JoinColumn(nullable: true, onDelete: 'SET NULL')]
    private ?Employee $employee = null;

    #[ORM\Column]
    private \DateTime $assignedAt;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $returnedAt = null;

    public function __construct(
        Asset $asset,
        ?Employee $employee = null
    ) {
        $this->asset = $asset;
        $this->employee = $employee;
        $this->assignedAt = new \DateTime();
    }

    public function markAsReturned(): void
    {
        $this->returnedAt = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getAsset(): Asset
    {
        return $this->asset;
    }

    public function getEmployee(): ?Employee
    {
        return $this->employee;
    }

    public function getAssignedAt(): \DateTime
    {
        return $this->assignedAt;
    }

    public function getReturnedAt(): ?\DateTime
    {
        return $this->returnedAt;
    }
}