<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class AssetApiControllerTest extends WebTestCase
{
    public function testIndexReturnsForbiddenWithoutOriginHeader(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/assets');
        $this->assertResponseStatusCodeSame(403);
    }

    public function testIndexReturnsUnauthorizedWithoutSession(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/assets', [], [], [
            'HTTP_ORIGIN' => 'http://localhost:5173'
        ]);
        $this->assertResponseStatusCodeSame(401);
    }
}