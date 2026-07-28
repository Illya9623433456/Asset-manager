<?php

declare(strict_types=1);

namespace App\Dto;

class LicenseReportItemDto
{
    public function __construct(
        public readonly int $id,
        public readonly string $softwareName,
        public readonly string $licenseKey,
        public readonly string $assignedTo,
        public readonly string $expiryDate,
        public readonly int $daysRemaining
    ) {}

    public function toCsvArray(): array
    {
        return [
            $this->softwareName,
            $this->licenseKey,
            $this->assignedTo,
            $this->expiryDate,
            $this->daysRemaining
        ];
    }
}