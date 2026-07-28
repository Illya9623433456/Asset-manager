<?php

namespace App\Tests\Entity;

use PHPUnit\Framework\TestCase;
use App\Entity\Asset;
use App\Entity\Employee;

class AssetUnitTest extends TestCase
{
    public function testAssetEntityLogic(): void
    {
        $asset = new Asset();
        $asset->setName('Dell XPS 15');
        $asset->setStatus('dostępny');

        $this->assertEquals('Dell XPS 15', $asset->getName());
        $this->assertNull($asset->getDeletedAt());

        $employee = new Employee();
        $employee->setFirstName('Jan');
        $employee->setLastName('Kowalski');
        $asset->setEmployee($employee);

        $this->assertEquals('Jan', $asset->getEmployee()->getFirstName());
        $now = new \DateTime();
        $asset->setDeletedAt($now);
        $this->assertNotNull($asset->getDeletedAt());
    }
}