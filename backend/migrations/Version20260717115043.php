<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260717115043 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE asset_history (id INT AUTO_INCREMENT NOT NULL, assigned_at DATETIME NOT NULL, returned_at DATETIME DEFAULT NULL, asset_id INT NOT NULL, employee_id INT DEFAULT NULL, INDEX IDX_4454311D5DA1941 (asset_id), INDEX IDX_4454311D8C03F15C (employee_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE asset_history ADD CONSTRAINT FK_4454311D5DA1941 FOREIGN KEY (asset_id) REFERENCES asset (id)');
        $this->addSql('ALTER TABLE asset_history ADD CONSTRAINT FK_4454311D8C03F15C FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE SET NULL');
        $this->addSql('ALTER TABLE asset ADD deleted_at DATETIME DEFAULT NULL');
        $this->addSql('ALTER TABLE employee ADD deleted_at DATETIME DEFAULT NULL');
        $this->addSql('ALTER TABLE license ADD deleted_at DATETIME DEFAULT NULL, CHANGE expiry_date expiry_date DATETIME DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE asset_history DROP FOREIGN KEY FK_4454311D5DA1941');
        $this->addSql('ALTER TABLE asset_history DROP FOREIGN KEY FK_4454311D8C03F15C');
        $this->addSql('DROP TABLE asset_history');
        $this->addSql('ALTER TABLE asset DROP deleted_at');
        $this->addSql('ALTER TABLE employee DROP deleted_at');
        $this->addSql('ALTER TABLE license DROP deleted_at, CHANGE expiry_date expiry_date DATETIME NOT NULL');
    }
}
