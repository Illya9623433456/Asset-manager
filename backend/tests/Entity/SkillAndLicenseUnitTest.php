<?php

namespace App\Tests\Entity;

use PHPUnit\Framework\TestCase;
use App\Entity\Skill;
use App\Entity\License;
use App\Entity\Employee;

class SkillAndLicenseUnitTest extends TestCase
{
    public function testSkillEntityLogic(): void
    {
        $skill = new Skill();
        $skill->setName('Docker / Kubernetes');

        $this->assertEquals('Docker / Kubernetes', $skill->getName());

        $employee = new Employee();
        $employee->setFirstName('Anna');
        $employee->setLastName('Nowak');

        $skill->addEmployee($employee);
        $this->assertCount(1, $skill->getEmployees());
        $this->assertTrue($skill->getEmployees()->contains($employee));

        $skill->removeEmployee($employee);
        $this->assertCount(0, $skill->getEmployees());
    }

    public function testLicenseEntityLogic(): void
    {
        $license = new License();
        $license->setSoftwareName('JetBrains All Products Pack');
        $license->setLicenseKey('XXXX-YYYY-ZZZZ');
        $license->setExpiryDate(null);
        $this->assertEquals('JetBrains All Products Pack', $license->getSoftwareName());
        $this->assertNull($license->getExpiryDate());
        $this->assertNull($license->getEmployee());
        $employee = new Employee();
        $employee->setFirstName('Piotr');
        $license->setEmployee($employee);
        $this->assertNotNull($license->getEmployee());
        $this->assertEquals('Piotr', $license->getEmployee()->getFirstName());
        $expiryDate = new \DateTime('2026-12-31');
        $license->setExpiryDate($expiryDate);
        $this->assertEquals($expiryDate, $license->getExpiryDate());
    }
}