<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\ReportConfig;
use App\Service\LicenseReportService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\Routing\Attribute\Route;

class ReportApiController extends AbstractController
{
    public function __construct(
        private readonly LicenseReportService $reportService,
        private readonly EntityManagerInterface $entityManager,
        private readonly MailerInterface $mailer 
    ) {}

    #[Route('/api/reports/licenses', name: 'api_report_licenses_preview', methods: ['GET'])]
    public function previewLicenses(Request $request): JsonResponse
    {
        $days = (int) $request->query->get('days', 30);
        $dtos = $this->reportService->getExpiringLicensesDto($days);

        $data = array_map(fn($dto) => [
            'id' => $dto->id,
            'softwareName' => $dto->softwareName,
            'licenseKey' => $dto->licenseKey,
            'assignedTo' => $dto->assignedTo,
            'expiryDate' => $dto->expiryDate,
            'daysRemaining' => $dto->daysRemaining,
        ], $dtos);

        return new JsonResponse($data);
    }

    #[Route('/api/reports/licenses/download', name: 'api_report_licenses_download', methods: ['GET'])]
    public function downloadCsv(Request $request): Response
    {
        $days = (int) $request->query->get('days', 30);
        $csvData = $this->reportService->generateCsvContent($days);

        $response = new Response($csvData);
        $response->headers->set('Content-Type', 'text/csv; charset=utf-8');
        $response->headers->set('Content-Disposition', 'attachment; filename="raport_licencji_' . date('Y-m-d') . '.csv"');

        return $response;
    }

    #[Route('/api/reports/config', name: 'api_report_config_get', methods: ['GET'])]
    public function getConfig(): JsonResponse
    {
        $config = $this->entityManager->getRepository(ReportConfig::class)->findOneBy([]);
        
        if (!$config) {
            $config = new ReportConfig();
            $this->entityManager->persist($config);
            $this->entityManager->flush();
        }

        return new JsonResponse([
            'recipients' => implode(', ', $config->getRecipients()),
            'daysThreshold' => $config->getDaysThreshold(),
            'frequency' => $config->getFrequency(),
            'isActive' => $config->isIsActive(),
            'lastSentAt' => $config->getLastSentAt() ? $config->getLastSentAt()->format('Y-m-d H:i:s') : null,
            'lastStatus' => $config->getLastStatus(),
        ]);
    }

    #[Route('/api/reports/config', name: 'api_report_config_save', methods: ['POST'])]
    public function saveConfig(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        $config = $this->entityManager->getRepository(ReportConfig::class)->findOneBy([]);
        if (!$config) {
            $config = new ReportConfig();
            $this->entityManager->persist($config);
        }

        $recipientsRaw = $data['recipients'] ?? '';
        $recipientsArray = array_filter(array_map('trim', explode(',', (string)$recipientsRaw)));

        $config->setRecipients($recipientsArray);
        $config->setDaysThreshold((int) ($data['daysThreshold'] ?? 30));
        $config->setFrequency($data['frequency'] ?? 'daily');
        $config->setIsActive((bool) ($data['isActive'] ?? true));

        $this->entityManager->flush();
        if ($config->isIsActive() && !empty($recipientsArray)) {
            try {
                $days = $config->getDaysThreshold();
                $csvContent = $this->reportService->generateCsvContent($days);

                $email = (new Email())
                    ->from('no-reply@assetmanager.local')
                    ->to(...$recipientsArray)
                    ->subject('[Raport] Wykaz wygasających licencji - ' . date('Y-m-d'))
                    ->html("<p>Cześć,</p><p>W załączniku znajduje się automatycznie wygenerowany raport licencji wygasających w ciągu najbliższych <strong>{$days} dni</strong>.</p>")
                    ->attach($csvContent, "raport_licencji_" . date('Y-m-d') . ".csv", 'text/csv');

                $this->mailer->send($email);

                $config->setLastSentAt(new \DateTime());
                $config->setLastStatus('SUCCESS: Wysyłka zakończona pomyślnie do ' . implode(', ', $recipientsArray));
                $this->entityManager->flush();
            } catch (\Exception $e) {
                $config->setLastSentAt(new \DateTime());
                $config->setLastStatus('ERROR: ' . $e->getMessage());
                $this->entityManager->flush();
            }
        }

        return new JsonResponse(['message' => 'Ustawienia raportu zapisane i wysłano e-mail!']);
    }
}