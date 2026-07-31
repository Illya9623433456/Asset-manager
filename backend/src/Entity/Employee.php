<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\EmployeeRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: EmployeeRepository::class)]
class Employee implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    private string $firstName;

    #[ORM\Column(length: 255)]
    private string $lastname;

    #[ORM\Column(length: 180, unique: true)]
    private string $email;

    #[ORM\Column]
    private array $roles = [];

    #[ORM\Column(length: 255)]
    private string $password;

    #[ORM\Column(length: 6, nullable: true)]
    private ?string $mfaCode = null;

    #[ORM\Column(type: 'datetime', nullable: true)]
    private ?\DateTime $mfaExpiresAt = null;

    #[ORM\Column(type: 'integer', options: ['default' => 0])]
    private int $mfaAttempts = 0;

    /**
     * @var Collection<int, Asset>
     */
    #[ORM\OneToMany(targetEntity: Asset::class, mappedBy: 'employee')]
    private Collection $assets;

    /**
     * @var Collection<int, License>
     */
    #[ORM\OneToMany(targetEntity: License::class, mappedBy: 'employee')]
    private Collection $licenses;

    /**
     * @var Collection<int, Skill>
     */
    #[ORM\ManyToMany(targetEntity: Skill::class, mappedBy: 'employees')]
    private Collection $skills;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $deletedAt = null;

    /**
     * @var Collection<int, AssetHistory>
     */
    #[ORM\OneToMany(targetEntity: AssetHistory::class, mappedBy: 'employee', cascade: ['persist'])]
    private Collection $assetHistories;

    /**
     * @var Collection<int, Ticket>
     */
    #[ORM\OneToMany(targetEntity: Ticket::class, mappedBy: 'employee', orphanRemoval: true)]
    private Collection $tickets;

    public function __construct(
        string $firstName,
        string $lastname,
        string $email,
        string $password,
        array $roles = ['ROLE_USER']
    ) {
        $this->firstName = $firstName;
        $this->lastname = $lastname;
        $this->email = $email;
        $this->password = $password;
        $this->roles = $roles;
        $this->assets = new ArrayCollection();
        $this->licenses = new ArrayCollection();
        $this->skills = new ArrayCollection();
        $this->assetHistories = new ArrayCollection();
        $this->tickets = new ArrayCollection();
    }

    public function updateProfile(string $firstName, string $lastname, string $email, array $roles): void
    {
        $this->firstName = $firstName;
        $this->lastname = $lastname;
        $this->email = $email;
        $this->roles = $roles;
    }

    public function changePassword(string $hashedPassword): void
    {
        $this->password = $hashedPassword;
    }

    public function assignAsset(Asset $asset): void
{
    if (!$this->assets->contains($asset)) {
        $this->assets->add($asset);
        $asset->setEmployee($this);
        $asset->setStatus('w użyciu');
        $history = new AssetHistory($asset, $this);
        $this->assetHistories->add($history);
    }
}

    public function unassignAsset(Asset $asset): void
    {
        if ($this->assets->removeElement($asset)) {
            if ($asset->getEmployee() === $this) {
                $asset->setEmployee(null);
                $asset->setStatus('dostępny');
            }
        }
    }

    public function markAsDeleted(): void
    {
        $this->deletedAt = new \DateTime();
        foreach ($this->assets as $asset) {
            $this->unassignAsset($asset);
        }
        foreach ($this->licenses as $license) {
            $license->setEmployee(null);
        }
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getFirstName(): string
    {
        return $this->firstName;
    }

    public function getLastname(): string
    {
        return $this->lastname;
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function getUserIdentifier(): string
    {
        return $this->email;
    }

    public function getRoles(): array
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_USER';
        return array_unique($roles);
    }

    public function getPassword(): string
    {
        return $this->password;
    }

    public function eraseCredentials(): void {}

    public function getAssets(): Collection
    {
        return $this->assets;
    }

    public function getLicenses(): Collection
    {
        return $this->licenses;
    }

    public function getSkills(): Collection
    {
        return $this->skills;
    }

    public function addSkill(Skill $skill): self
    {
        if (!$this->skills->contains($skill)) {
            $this->skills->add($skill);
            $skill->addEmployee($this);
        }
        return $this;
    }

    public function removeSkill(Skill $skill): self
    {
        if ($this->skills->removeElement($skill)) {
            $skill->removeEmployee($this);
        }
        return $this;
    }

    public function getDeletedAt(): ?\DateTime
    {
        return $this->deletedAt;
    }

    public function getMfaCode(): ?string
    {
        return $this->mfaCode;
    }

    public function setMfaCode(?string $mfaCode): self
    {
        $this->mfaCode = $mfaCode;
        return $this;
    }

    public function getMfaExpiresAt(): ?\DateTime
    {
        return $this->mfaExpiresAt;
    }

    public function setMfaExpiresAt(?\DateTime $mfaExpiresAt): self
    {
        $this->mfaExpiresAt = $mfaExpiresAt;
        return $this;
    }

    public function getMfaAttempts(): int
    {
        return $this->mfaAttempts;
    }

    public function setMfaAttempts(int $mfaAttempts): self
    {
        $this->mfaAttempts = $mfaAttempts;
        return $this;
    }

    public function incrementMfaAttempts(): self
    {
        $this->mfaAttempts++;
        return $this;
    }

    public function clearMfaData(): self
    {
        $this->mfaCode = null;
        $this->mfaExpiresAt = null;
        $this->mfaAttempts = 0;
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
            $ticket->setEmployee($this);
        }
        return $this;
    }

    public function removeTicket(Ticket $ticket): static
    {
        if ($this->tickets->removeElement($ticket)) {
            if ($ticket->getEmployee() === $this) {
                $ticket->setEmployee(null);
            }
        }
        return $this;
    }
}