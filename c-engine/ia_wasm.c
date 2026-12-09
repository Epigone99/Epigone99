/*
** E P I G O N E — Ia_Beginner WebAssembly C Engine
** Direct freestanding port of Ia_Beginner/XOR/nn.c & CIRCLE/neural_network.c
** Compile with: npm run build:wasm (requires emcc or clang + wasm-ld)
*/

#include <stdint.h>

#define MAX_HIDDEN 64

static uint32_t rng_state = 2463534242u;

static float fast_rand01(void)
{
    uint32_t x = rng_state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    rng_state = x;
    return (float)(x & 0x00FFFFFFu) / 16777216.0f;
}

static float rand_float(float min, float max)
{
    return min + fast_rand01() * (max - min);
}

static float fast_expf(float x)
{
    if (x < -20.0f) return 0.0f;
    if (x > 20.0f) return 485165195.0f;
    /* Range reduction: exp(x) = 2^k * exp(r) via Taylor */
    float ln2 = 0.69314718f;
    int k = (int)(x / ln2);
    float r = x - (float)k * ln2;
    float e = 1.0f + r * (1.0f + r * (0.5f + r * (0.16666667f + r * (0.04166667f + r * 0.00833333f))));
    if (k >= 0) {
        for (int i = 0; i < k; i++) e *= 2.0f;
    } else {
        for (int i = 0; i < -k; i++) e *= 0.5f;
    }
    return e;
}

static float fast_sqrtf(float x)
{
    if (x <= 0.0f) return 0.0f;
    float g = x;
    for (int i = 0; i < 8; i++)
        g = 0.5f * (g + x / g);
    return g;
}

static float sigmoid(float x)
{
    return 1.0f / (1.0f + fast_expf(-x));
}

typedef struct {
    int hidden_size;
    float w1[2 * MAX_HIDDEN];
    float b1[MAX_HIDDEN];
    float w2[MAX_HIDDEN];
    float b2;
    float a1[MAX_HIDDEN];
    float a2;
} NeuralNet;

/* Two slots: 0 = XOR, 1 = CIRCLE */
static NeuralNet nets[2];

void nn_seed(uint32_t seed)
{
    rng_state = seed ? seed : 2463534242u;
}

void nn_create(int slot, int hidden_size)
{
    if (slot < 0 || slot > 1) return;
    if (hidden_size < 1) hidden_size = 1;
    if (hidden_size > MAX_HIDDEN) hidden_size = MAX_HIDDEN;

    NeuralNet *nn = &nets[slot];
    nn->hidden_size = hidden_size;

    /* Initialisation Xavier (identique à Ia_Beginner/XOR/nn.c) */
    float limit1 = fast_sqrtf(6.0f / (float)(2 + hidden_size));
    float limit2 = fast_sqrtf(6.0f / (float)(hidden_size + 1));

    for (int j = 0; j < hidden_size; j++) {
        nn->w1[0 * MAX_HIDDEN + j] = rand_float(-limit1, limit1);
        nn->w1[1 * MAX_HIDDEN + j] = rand_float(-limit1, limit1);
        nn->b1[j] = 0.0f;
        nn->w2[j] = rand_float(-limit2, limit2);
        nn->a1[j] = 0.0f;
    }
    nn->b2 = 0.0f;
    nn->a2 = 0.0f;
}

float nn_forward(int slot, float x0, float x1)
{
    NeuralNet *nn = &nets[slot];
    float out_sum = nn->b2;

    for (int j = 0; j < nn->hidden_size; j++) {
        float z1 = x0 * nn->w1[0 * MAX_HIDDEN + j]
                 + x1 * nn->w1[1 * MAX_HIDDEN + j]
                 + nn->b1[j];
        float h = sigmoid(z1);
        nn->a1[j] = h;
        out_sum += h * nn->w2[j];
    }
    nn->a2 = sigmoid(out_sum);
    return nn->a2;
}

float nn_train(int slot, float x0, float x1, float target, float lr)
{
    NeuralNet *nn = &nets[slot];
    float pred = nn_forward(slot, x0, x1);
    float err = pred - target;
    float loss = err * err;
    float d2 = err * pred * (1.0f - pred);

    for (int j = 0; j < nn->hidden_size; j++) {
        float h = nn->a1[j];
        float d1 = d2 * nn->w2[j] * h * (1.0f - h);
        nn->w2[j] -= lr * h * d2;
        nn->b1[j] -= lr * d1;
        nn->w1[0 * MAX_HIDDEN + j] -= lr * x0 * d1;
        nn->w1[1 * MAX_HIDDEN + j] -= lr * x1 * d1;
    }
    nn->b2 -= lr * d2;
    return loss;
}

float nn_get_w1(int slot, int input_idx, int j)
{
    return nets[slot].w1[input_idx * MAX_HIDDEN + j];
}

float nn_get_w2(int slot, int j)
{
    return nets[slot].w2[j];
}

float nn_get_a1(int slot, int j)
{
    return nets[slot].a1[j];
}
