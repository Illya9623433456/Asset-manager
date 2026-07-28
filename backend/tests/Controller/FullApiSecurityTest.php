<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class FullApiSecurityTest extends WebTestCase
{
    public function testAllApiEndpointsRequireOriginHeader(): void
    {
        $client = static::createClient();

        $endpoints = [
            '/api/employees',
            '/api/skills',
            '/api/licenses',
            '/api/asset-history'
        ];

        foreach ($endpoints as $endpoint) {
            $client->request('GET', $endpoint);
            $this->assertResponseStatusCodeSame(
                403, 
                sprintf('Endpoint %s nie zablokował zapytania bez nagłówka Origin!', $endpoint)
            );
        }
    }

    public function testAllApiEndpointsRequireActiveSession(): void
    {
        $client = static::createClient();

        $endpoints = [
            '/api/employees',
            '/api/employees/1/asset-history',
            '/api/skills',
            '/api/licenses',
            '/api/asset-history'
        ];

        foreach ($endpoints as $endpoint) {
            $client->request('GET', $endpoint, [], [], [
                'HTTP_ORIGIN' => 'http://localhost:5173'
            ]);
            $this->assertResponseStatusCodeSame(
                401, 
                sprintf('Endpoint %s zezwolił na dostęp bez zalogowania!', $endpoint)
            );
        }
    }
}