<?php

declare(strict_types=1);

namespace App\Command;

use App\Entity\ReportConfig;
use App\Service\LicenseReportService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

#[AsCommand(
    name: 'app:send-license-report',
    description: 'Generuje i wysyła automatyczny raport CSV z wygasającymi licencjami'
)]
class SendLicenseReportCommand extends Command
{
    public function __construct(
        private readonly LicenseReportService $reportService,
        private readonly EntityManagerInterface $entityManager,
        private readonly MailerInterface $mailer
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $config = $this->entityManager->getRepository(ReportConfig::class)->findOneBy([]);
        if (!$config) {
            $config = new ReportConfig();
            $config->setIsActive(true);
            $config->setRecipients(['admin@firma.pl']);
            $config->setDaysThreshold(30);
            $this->entityManager->persist($config);
            $this->entityManager->flush();
        }

        if (!$config->isIsActive()) {
            $output->writeln('<comment>Automatyczna wysyłka jest wyłączona w konfiguracji.</comment>');
            return Command::SUCCESS;
        }

        $recipients = $config->getRecipients();
        if (empty($recipients)) {
            $output->writeln('<error>Brak zdefiniowanych odbiorców raportu.</error>');
            return Command::FAILURE;
        }

        try {
            $days = $config->getDaysThreshold();
            $csvContent = $this->reportService->generateCsvContent($days);

            $email = (new Email())
                ->from('no-reply@assetmanager.local')
                ->to(...$recipients)
                ->subject('[Raport] Wykaz wygasających licencji - ' . date('Y-m-d'))
                ->html("<p>Cześć,</p><p>W załączniku znajduje się automatycznie wygenerowany raport licencji wygasających w ciągu najbliższych <strong>{$days} dni</strong>.</p>")
                ->attach($csvContent, "raport_licencji_" . date('Y-m-d') . ".csv", 'text/csv');

            $this->mailer->send($email);

            $config->setLastSentAt(new \DateTime());
            $config->setLastStatus('SUCCESS: Wysyłka zakończona pomyślnie do ' . implode(', ', $recipients));
            $this->entityManager->flush();

            $output->writeln('<info>Raport został pomyślnie wysłany!</info>');
            return Command::SUCCESS;

        } catch (\Exception $e) {
            $config->setLastSentAt(new \DateTime());
            $config->setLastStatus('ERROR: ' . $e->getMessage());
            $this->entityManager->flush();

            $output->writeln('<error>Błąd podczas wysyłki: ' . $e->getMessage() . '</error>');
            return Command::FAILURE;
        }
    }
}