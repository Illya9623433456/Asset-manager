<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\AssetHistory;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class AssetHistoryRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, AssetHistory::class);
    }

    public function save(AssetHistory $entity, bool $flush = true): void
    {
        $this->getEntityManager()->persist($entity);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function remove(AssetHistory $entity, bool $flush = true): void
    {
        $this->getEntityManager()->remove($entity);
        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    public function findAllWithDetails(): array
    {
        return $this->createQueryBuilder('ah')
            ->leftJoin('ah.asset', 'a')
            ->addSelect('a')
            ->leftJoin('ah.employee', 'e')
            ->addSelect('e')
            ->orderBy('ah.id', 'DESC')
            ->getQuery()
            ->getResult();
    }
}