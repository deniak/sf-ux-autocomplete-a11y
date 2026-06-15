<?php

declare(strict_types=1);

namespace App\Form;

use App\Controller\CountryAutocompleteController;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

final class DemoFormType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $countries = CountryAutocompleteController::getCountries();
        $countryChoices = array_flip($countries);

        $builder
            ->add('countrySingle', ChoiceType::class, [
                'label' => 'Country (static list, single-select)',
                'choices' => $countryChoices,
                'placeholder' => 'Select a country…',
                'required' => false,
                'autocomplete' => true,
                // Put accessible-autocomplete first so it connects before the UX controller fires autocomplete:connect
                'attr' => ['data-controller' => 'accessible-autocomplete'],
            ])
            ->add('countryMulti', ChoiceType::class, [
                'label' => 'Countries (static list, multi-select)',
                'choices' => $countryChoices,
                'placeholder' => 'Type to search…',
                'required' => false,
                'multiple' => true,
                'autocomplete' => true,
                'attr' => ['data-controller' => 'accessible-autocomplete'],
            ])
            ->add('countryAjax', ChoiceType::class, [
                'label' => 'Country (AJAX search, single-select — type ≥ 3 chars)',
                'choices' => [],
                'required' => false,
                'autocomplete' => true,
                'autocomplete_url' => '/api/countries',
                'attr' => ['data-controller' => 'accessible-autocomplete'],
            ])
            ->add('submit', SubmitType::class, [
                'label' => 'Submit',
                'attr' => ['class' => 'btn btn-primary mt-3'],
            ]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([]);
    }
}
