<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'report_config')]
class ReportConfig
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(type: 'json')]
    private array $recipients = ['admin@firma.pl'];

    #[ORM\Column(type: 'integer')]
    private int $daysThreshold = 30;

    #[ORM\Column(type: 'string', length: 20)]
    private string $frequency = 'daily';

    #[ORM\Column(type: 'boolean')]
    private bool $isActive = true;

    #[ORM\Column(type: 'datetime', nullable: true)]
    private ?\DateTimeInterface $lastSentAt = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $lastStatus = null;

    public function getId(): ?int { return $this->id; }

    public function getRecipients(): array { return $this->recipients; }
    public function setRecipients(array $recipients): self { $this->recipients = $recipients; return $this; }

    public function getDaysThreshold(): int { return $this->daysThreshold; }
    public function setDaysThreshold(int $daysThreshold): self { $this->daysThreshold = $daysThreshold; return $this; }

    public function getFrequency(): string { return $this->frequency; }
    public function setFrequency(string $frequency): self { $this->frequency = $frequency; return $this; }

    public function isIsActive(): bool { return $this->isActive; }
    public function setIsActive(bool $isActive): self { $this->isActive = $isActive; return $this; }

    public function getLastSentAt(): ?\DateTimeInterface { return $this->lastSentAt; }
    public function setLastSentAt(?\DateTimeInterface $lastSentAt): self { $this->lastSentAt = $lastSentAt; return $this; }

    public function getLastStatus(): ?string { return $this->lastStatus; }
    public function setLastStatus(?string $lastStatus): self { $this->lastStatus = $lastStatus; return $this; }
}