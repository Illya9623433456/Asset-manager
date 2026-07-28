<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\LicenseRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: LicenseRepository::class)]
class License
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    private string $softwareName;

    #[ORM\Column(length: 255)]
    private string $licenseKey;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $expiryDate = null;

    #[ORM\ManyToOne(inversedBy: 'licenses')]
    private ?Employee $employee = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $deletedAt = null;

    public function __construct(
        string $softwareName,
        string $licenseKey,
        ?\DateTime $expiryDate = null
    ) {
        $this->softwareName = $softwareName;
        $this->licenseKey = $licenseKey;
        $this->expiryDate = $expiryDate;
    }

    public function updateDetails(string $softwareName, string $licenseKey, ?\DateTime $expiryDate): void
    {
        $this->softwareName = $softwareName;
        $this->licenseKey = $licenseKey;
        $this->expiryDate = $expiryDate;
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

    public function getSoftwareName(): string
    {
        return $this->softwareName;
    }

    public function getLicenseKey(): string
    {
        return $this->licenseKey;
    }

    public function getExpiryDate(): ?\DateTime
    {
        return $this->expiryDate;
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
}