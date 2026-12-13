import { createRouter, createWebHistory } from 'vue-router';
import VisitorHomeView from '../features/home/VisitorHomeView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // TODO(KAN-127) : afficher l'accueil connecté quand l'authentification (KAN-99) existera.
    { path: '/', name: 'home', component: VisitorHomeView },
    // Pages pas encore développées (connexion, terrains, tournois…).
    {
      path: '/:pathMatch(.*)*',
      name: 'coming-soon',
      component: () => import('../shared/pages/ComingSoonView.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

export default router;
