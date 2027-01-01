export const PORTFOLIO_CONFIG = {
  brand: 'E P I G O N E',
  tagLine: 'ÉTUDIANT EPITECH // PORTFOLIO',
  motto: 'Each project is a little step forward to the ILLUMINATION.',
  role: 'Étudiant à Epitech',
  introShort:
    "Étudiant à Epitech (PGE 1). Développement C sous Linux, projets graphiques CSFML et réseaux de neurones en C.",
  status: 'ÉTUDIANT EPITECH · DISPONIBLE',
  location: 'FRANCE',
  email: 'contact@epigone.dev',
  github: 'https://github.com/Epigone99',
  githubHandle: 'Epigone99',
  linkedin: 'https://www.linkedin.com/in/baptiste-repaux-a57264368/',
};

export const EPITECH_HIGHLIGHTS = [
  {
    title: 'Projets C & CSFML',
    desc: 'My_Hunter, My_Radar, gestion mémoire, parsing et programmation système sous Linux.',
  },
  {
    title: 'Ia_Beginner',
    desc: 'Réseaux de neurones codés en C sans librairie externe (XOR, Circle, M-MNIST).',
  },
];

export const STACK_GROUPS = [
  {
    category: 'CURSUS EPITECH & SYSTÈMES',
    items: ['C (C99/C11)', 'CSFML (Graphique 2D)', 'Makefile', 'Linux / Shell', 'Algorithmique'],
  },
  {
    category: 'IA_BEGINNER',
    items: ['Réseaux de neurones en C', 'Rétropropagation', 'Calcul matriciel', 'Initialisation Xavier'],
  },
  {
    category: 'WEB & INTERFACES',
    items: ['TypeScript', 'React', 'HTML5 Canvas', 'Tailwind CSS'],
  },
  {
    category: 'OUTILS & DEBUG',
    items: ['Git / GitHub', 'GCC / Clang', 'GDB / Valgrind', 'WebAssembly'],
  },
];

export const C_SOURCES = {
  xor: `/*
** EPITECH PROJECT, 2026 — Ia_Beginner/XOR/nn.c
** Réseau de neurones 2 -> hidden_size -> 1 en C
*/

float sigmoid(float x)
{
    return 1.0f / (1.0f + expf(-x));
}

float nn_forward(NeuralNet *nn, float x0, float x1)
{
    MAT_AT(nn->a0, 0, 0) = x0;
    MAT_AT(nn->a0, 0, 1) = x1;

    // Couche cachée a1
    mat_mul(nn->a1, nn->a0, nn->w1);
    mat_add(nn->a1, nn->b1);
    mat_apply(nn->a1, sigmoid);

    // Couche de sortie a2
    mat_mul(nn->a2, nn->a1, nn->w2);
    mat_add(nn->a2, nn->b2);
    mat_apply(nn->a2, sigmoid);

    return MAT_AT(nn->a2, 0, 0);
}

float nn_train(NeuralNet *nn, float x0, float x1, float target, float lr)
{
    float pred = nn_forward(nn, x0, x1);
    float err = pred - target;
    float loss = err * err;
    float d2 = err * pred * (1.0f - pred);

    for (int j = 0; j < nn->hidden_size; j++) {
        float h = MAT_AT(nn->a1, 0, j);
        float d1 = d2 * MAT_AT(nn->w2, j, 0) * h * (1.0f - h);
        MAT_AT(nn->w2, j, 0) -= lr * h * d2;
        MAT_AT(nn->b1, 0, j) -= lr * d1;
        MAT_AT(nn->w1, 0, j) -= lr * x0 * d1;
        MAT_AT(nn->w1, 1, j) -= lr * x1 * d1;
    }
    MAT_AT(nn->b2, 0, 0) -= lr * d2;
    return loss;
}`,

  circle: `/*
** EPITECH PROJECT, 2026 — Ia_Beginner/CIRCLE/main.c & training.c
** Classifieur géométrique 2D : x² + y² < 0.7²
*/

void fill_train(Point *T)
{
    T->x = rand_float(-1.0f, 1.0f);
    T->y = rand_float(-1.0f, 1.0f);
    T->label = ((T->x * T->x + T->y * T->y) < 0.7f * 0.7f) ? 1.0f : 0.0f;
}

// Boucle d'entraînement : 2000 epochs x 200 points (lr = 0.1f)
for (int epoch = 0; epoch < 2000; epoch++) {
    float loss = 0.0f;
    for (int t = 0; t < 200; t++) {
        loss += nn_train(&nn, trainer[t].x, trainer[t].y,
                         trainer[t].label, 0.1f);
    }
}

// Rendu ASCII de la frontière apprise
for (float y = 1.0f; y >= -1.05f; y -= 0.1f) {
    for (float x = -1.0f; x <= 1.05f; x += 0.1f) {
        printf("%s", (nn_forward(&nn, x, y) > 0.6f) ? "# " : ". ");
    }
    printf("\\n");
}`,

  mnist: `/*
** EPITECH PROJECT, 2026 — Ia_Beginner/M-MNIST/parser.c
** Reconnaissance de chiffres manuscrits (28x28) — Module en construction
*/

static int handle_opt(int opt, options_t *opts)
{
    if (opt == 'h') {
        print_help();
        opts->help = true;
        return SUCCESS;
    }
    return put_error("invalid options : '-h' for help\\n");
}

int parse_opts(int ac, char **av, options_t *opts)
{
    int opt = 0;

    opterr = 0;
    if (ac < 2) {
        print_help();
        return FAILURE;
    }
    while ((opt = getopt(ac, av, "+h")) != -1) {
        if (handle_opt(opt, opts) == FAILURE)
            return FAILURE;
        if (opts->help == true)
            return SUCCESS;
    }
    return SUCCESS;
}`,

  myHunter: `/*
** EPITECH PROJECT, 2026 — my_hunter (CYBER HUNTER)
** Jeu de tir 2D en C / CSFML : 3 types de drones, combos & Sandevistan (slow-mo)
*/

static void update_one_drone(game_t *game, drone_t *drone, float delta_time)
{
    int fw = (drone->type == DRONE_HEAVY) ? 80 : 64;
    int fh = (drone->type == DRONE_HEAVY) ? 64 : 48;
    int row = (drone->type == DRONE_HEAVY && drone->hp < drone->max_hp) ? 1 : 0;

    drone->position.x += drone->speed_x * delta_time;
    drone->wave_phase += ((drone->type == DRONE_GLITCH) ? 5.0f : 2.0f) * delta_time;
    drone->position.y = drone->base_y + sinf(drone->wave_phase)
        * ((drone->type == DRONE_GLITCH) ? 45.0f : 8.0f);
    drone->anim_timer += delta_time;
    if (drone->anim_timer >= 0.09f) {
        drone->anim_timer = 0.0f;
        drone->frame = (drone->frame + 1) % 4;
    }
    sfSprite_setPosition(drone->sprite, drone->position);
    sfSprite_setTextureRect(drone->sprite,
        (sfIntRect){{drone->frame * fw, row * fh}, {fw, fh}});
    check_drone_escape(game, drone);
}

// Sandevistan (slow-motion 0.35x dans game.c)
world_dt = game->sandy_active ? (dt * 0.35f) : dt;`,

  myRadar: `/*
** EPITECH PROJECT, 2027 — my_radar (src/grid_collide.c & src/sim_update.c)
** Simulation de trafic aérien 2D en C / CSFML : grille spatiale O(N) 60×34
*/

static void insert_into_grid(sim_t *sim, int idx, float x, float y)
{
    int cx = clamp_cell((int)x >> CELL_SHIFT, GRID_W);
    int cy = clamp_cell((int)y >> CELL_SHIFT, GRID_H);
    int cell = cy * GRID_W + cx;

    sim->grid.next[idx] = sim->grid.head[cell];
    sim->grid.head[cell] = idx;
}

static void check_pair(aircraft_t *a, aircraft_t *b)
{
    if (fabsf(a->x - b->x) < HITBOX_SIZE
        && fabsf(a->y - b->y) < HITBOX_SIZE) {
        a->hit = 1;
        b->hit = 1;
    }
}

static void collide_cell(sim_t *sim, int cx, int cy)
{
    int head = sim->grid.head[cy * GRID_W + cx];

    if (head == -1)
        return;
    collide_same_cell(sim, head);
    collide_neighbor(sim, head, cx + 1, cy);
    collide_neighbor(sim, head, cx - 1, cy + 1);
    collide_neighbor(sim, head, cx, cy + 1);
    collide_neighbor(sim, head, cx + 1, cy + 1);
}`,
};
