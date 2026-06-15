<?php

declare(strict_types=1);

namespace App\Controller;

use App\Form\DemoFormType;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class DemoController extends AbstractController
{
    #[Route('/', name: 'app_demo')]
    public function index(Request $request): Response
    {
        $form = $this->createForm(DemoFormType::class);
        $form->handleRequest($request);

        $submitted = null;
        if ($form->isSubmitted() && $form->isValid()) {
            $submitted = $form->getData();
        }

        return $this->render('demo/index.html.twig', [
            'form' => $form,
            'submitted' => $submitted,
        ]);
    }
}
