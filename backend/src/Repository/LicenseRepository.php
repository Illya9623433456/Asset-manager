<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\License;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class LicenseRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, License::class);
    }

    public function save(License $entity, bool $flush = true): void
    {
        $this->getEntityManager()->persist($entity);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remove(License $entity, bool $flush = true): void
    {
        $this->getEntityManager()->remove($entity);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    /**
     * @return License[]
     */
    public function findExpiringLicenses(int $days): array
    {
        $targetDate = (new \DateTime('today'))->modify("+{$days} days");

        return $this->createQueryBuilder('l')
            ->leftJoin('l.employee', 'e')
            ->addSelect('e')
            ->where('l.deletedAt IS NULL')
            ->andWhere('l.expiryDate IS NOT NULL')
            ->andWhere('l.expiryDate <= :targetDate')
            ->setParameter('targetDate', $targetDate)
            ->orderBy('l.expiryDate', 'ASC')
            ->getQuery()
            ->getResult();
    }
}