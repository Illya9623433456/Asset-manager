<?php

declare(strict_types=1);

namespace App\Service;

use App\Dto\LicenseReportItemDto;
use App\Repository\LicenseRepository;

class LicenseReportService
{
    public function __construct(
        private readonly LicenseRepository $licenseRepository
    ) {}

    /**
     * @return LicenseReportItemDto[]
     */
    public function getExpiringLicensesDto(int $days = 30): array
    {
        $licenses = $this->licenseRepository->findExpiringLicenses($days);
        $today = new \DateTime('today');
        $dtos = [];
        foreach ($licenses as $license) {
            $expiryDate = $license->getExpiryDate();
            $interval = $today->diff($expiryDate);
            $daysRemaining = (int) $interval->format('%r%a');
            $assignedTo = 'Brak przypisania';
            if ($license->getEmployee()) {
                $assignedTo = $license->getEmployee()->getFirstName() . ' ' . $license->getEmployee()->getLastname();
            }
            $dtos[] = new LicenseReportItemDto(
                id: $license->getId(),
                softwareName: $license->getSoftwareName(),
                licenseKey: $license->getLicenseKey() ?? 'Brak klucza',
                assignedTo: $assignedTo,
                expiryDate: $expiryDate->format('Y-m-d'),
                daysRemaining: $daysRemaining
            );
        }
        return $dtos;
    }

    public function generateCsvContent(int $days = 30): string
    {
        $dtos = $this->getExpiringLicensesDto($days);
        $handle = fopen('php://temp', 'r+');
        fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));
        fputcsv($handle, [
            'Nazwa Licencji',
            'Klucz / Numer',
            'Przypisany Użytkownik',
            'Data Wygaśnięcia',
            'Dni Do Wygaśnięcia'
        ], ';');
        foreach ($dtos as $dto) {
            fputcsv($handle, $dto->toCsvArray(), ';');
        }
        rewind($handle);
        $csvContent = stream_get_contents($handle);
        fclose($handle);
        return $csvContent;
    }
}