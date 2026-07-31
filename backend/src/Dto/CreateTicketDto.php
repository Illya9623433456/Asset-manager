<?php
declare(strict_types=1);

namespace App\Dto;

class CreateTicketDto
{
    public string $subject;
    public string $content; 
    public ?int $assetId = null;
}