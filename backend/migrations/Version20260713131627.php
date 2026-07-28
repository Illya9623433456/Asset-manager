<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260713131627 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE skill (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(255) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE skill_employee (skill_id INT NOT NULL, employee_id INT NOT NULL, INDEX IDX_1F3718535585C142 (skill_id), INDEX IDX_1F3718538C03F15C (employee_id), PRIMARY KEY (skill_id, employee_id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE skill_employee ADD CONSTRAINT FK_1F3718535585C142 FOREIGN KEY (skill_id) REFERENCES skill (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE skill_employee ADD CONSTRAINT FK_1F3718538C03F15C FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE skill_employee DROP FOREIGN KEY FK_1F3718535585C142');
        $this->addSql('ALTER TABLE skill_employee DROP FOREIGN KEY FK_1F3718538C03F15C');
        $this->addSql('DROP TABLE skill');
        $this->addSql('DROP TABLE skill_employee');
    }
}
