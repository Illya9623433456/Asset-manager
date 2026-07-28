<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\Skill;
use App\Repository\SkillRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/skills', name: 'api_skills_')]
#[IsGranted('ROLE_USER')] 
class SkillApiController extends AbstractController
{
    public function __construct(
        private readonly SkillRepository $skillRepository
    ) {}

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $skills = $this->skillRepository->findAll();
        $data = [];
        foreach ($skills as $skill) {
            $data[] = [
                'id' => $skill->getId(), 
                'name' => $skill->getName()
            ];
        }
        return new JsonResponse($data);
    }

    #[Route('', name: 'save', methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function save(Request $request): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        if (empty($data['name'])) {
            return new JsonResponse(['error' => 'Nazwa kompetencji jest wymagana!'], 400);
        }
        if (isset($data['id'])) {
            $skill = $this->skillRepository->find($data['id']);
            if (!$skill) {
                return new JsonResponse(['error' => 'Nie znaleziono kompetencji do edycji!'], 404);
            }
            $skill->updateName($data['name']);
            $message = 'Kompetencja zaktualizowana!';
            $status = 200;
        } else {
            $skill = new Skill($data['name']);
            $message = 'Nowa kompetencja została dodana!';
            $status = 201;
        }
        $this->skillRepository->save($skill, true);
        return new JsonResponse(['success' => true, 'message' => $message], $status);
    }

    #[Route('/{id}', name: 'delete', methods: ['DELETE'])]
    #[IsGranted('ROLE_ADMIN')]
    public function delete(int $id): JsonResponse
    {
        $skill = $this->skillRepository->find($id);
        if (!$skill) {
            return new JsonResponse(['error' => 'Nie znaleziono kompetencji!'], 404);
        }
        foreach ($skill->getEmployees() as $employee) {
            $skill->removeEmployee($employee);
        }
        $this->skillRepository->remove($skill, true);
        return new JsonResponse(['success' => true, 'message' => 'Kompetencja została trwale usunięta z bazy!']);
    }
}