<?php

declare(strict_types=1);

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

final class CountryAutocompleteController extends AbstractController
{
    private const COUNTRIES = [
        'AT' => 'Austria',
        'BE' => 'Belgium',
        'BG' => 'Bulgaria',
        'HR' => 'Croatia',
        'CY' => 'Cyprus',
        'CZ' => 'Czechia',
        'DK' => 'Denmark',
        'EE' => 'Estonia',
        'FI' => 'Finland',
        'FR' => 'France',
        'DE' => 'Germany',
        'GR' => 'Greece',
        'HU' => 'Hungary',
        'IE' => 'Ireland',
        'IT' => 'Italy',
        'LV' => 'Latvia',
        'LT' => 'Lithuania',
        'LU' => 'Luxembourg',
        'MT' => 'Malta',
        'NL' => 'Netherlands',
        'PL' => 'Poland',
        'PT' => 'Portugal',
        'RO' => 'Romania',
        'SK' => 'Slovakia',
        'SI' => 'Slovenia',
        'ES' => 'Spain',
        'SE' => 'Sweden',
    ];

    #[Route('/api/countries', name: 'app_autocomplete_country')]
    public function search(Request $request): JsonResponse
    {
        $query = strtolower(trim((string) $request->query->get('query', '')));

        if (strlen($query) < 3) {
            return $this->json(['results' => []]);
        }

        $results = [];
        foreach (self::COUNTRIES as $code => $name) {
            if (str_contains(strtolower($name), $query)) {
                $results[] = ['value' => $code, 'text' => $name];
            }
        }

        return $this->json(['results' => $results]);
    }

    public static function getCountries(): array
    {
        return self::COUNTRIES;
    }
}
