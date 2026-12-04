export interface SeedVideoItem {
  title: string
  youtubeVideoId: string
  youtubeUrl: string
  category:
    'html_css' | 'javascript' | 'python' | 'calculo' | 'git' | 'algoritmos' | 'backend' | 'geral'
}

function video(
  title: string,
  youtubeVideoId: string,
  category: SeedVideoItem['category']
): SeedVideoItem {
  return {
    title,
    youtubeVideoId,
    youtubeUrl: `https://www.youtube.com/watch?v=${youtubeVideoId}`,
    category,
  }
}

/**
 * Curated list of real, public, embeddable Portuguese educational YouTube videos
 * used by LessonFactory and database seeders.
 */
export const VERIFIED_YOUTUBE_VIDEOS: readonly SeedVideoItem[] = [
  // HTML5 & CSS3
  video('Aula 01 — Começa aqui o Curso de HTML5 e CSS3', 'Ejkb_YpuHWs', 'html_css'),
  video('Aula 02 — O que vamos aprender no Módulo 1 de HTML5 e CSS3', 'jgQjeqGRdgA', 'html_css'),
  video('Aula 03 — Curso Completo de HTML: Seu Primeiro Site do Zero', 'Fhy-5CtVkiM', 'html_css'),
  video('Aula 04 — Revisão Rápida: HTML5 Essencial em 5 Minutos', '5Hn58p-hYC0', 'html_css'),
  video('Aula 05 — Desafio Prático de HTML5 e CSS3 (Módulo 2)', 'xS2D9x8odoE', 'html_css'),

  // JavaScript Moderno
  video('Aula 01 — Apresentação do Curso de JavaScript Moderno', 'BXqUH86F-kA', 'javascript'),
  video('Aula 02 — O que o JavaScript é capaz de fazer?', 'Ptbk2af68e8', 'javascript'),
  video('Aula 03 — História do JavaScript e ECMAScript', 'rUTKomc2gG8', 'javascript'),
  video('Aula 04 — Variáveis e Tipos Primitivos em JavaScript', 'Vbabsye7mWo', 'javascript'),
  video('Aula 05 — Prática de JavaScript na Web', '1-w1RfGIov4', 'javascript'),

  // Python 3
  video('Aula 01 — Seja um Programador com Python 3', 'S9uPNppGsGo', 'python'),
  video('Aula 02 — Para que serve o Python?', 'Mp0vhMDI7fA', 'python'),
  video('Aula 03 — Instalando o Python 3 e o IDLE', 'VuKvR1J2LQE', 'python'),
  video('Aula 04 — Operadores Aritméticos em Python', 'Vw6gLypRKmY', 'python'),
  video('Aula 05 — Exercícios Práticos de Python 3', 'nIHq1MtJaKs', 'python'),

  // Cálculo I
  video('Aula 01 — Introdução e Noção Intuitiva de Limites', 'DkCHV5Kbx4o', 'calculo'),
  video('Aula 02 — Derivadas: Coeficientes da Reta Tangente', 'I11VcxwOCm0', 'calculo'),

  // Git & GitHub
  video('Aula 01 — O que é Git e Controle de Versão?', 'xEKo29OWILE', 'git'),
  video('Aula 02 — Git e GitHub: Conceitos Importantes', 'DqTITcMq68k', 'git'),
  video('Aula 03 — Git e GitHub na Prática: Guia para Iniciantes', '2alg7MQ6_sI', 'git'),

  // Algoritmos
  video('Aula 01 — Introdução a Algoritmos e Lógica de Programação', '8mei6uVttho', 'algoritmos'),
  video('Aula 02 — Construindo seu Primeiro Algoritmo', 'M2Af7gkbbro', 'algoritmos'),

  // Banco de Dados & Backend
  video('Aula 01 — O que é um Banco de Dados Relacional? (MySQL)', 'Ofktsne-utM', 'backend'),
  video('Aula 02 — API Node.js com TypeScript, Jest e TDD', 'W2ld5xRS3cY', 'backend'),

  // Sistemas & Física
  video('Aula 01 — Primeiros Passos no Linux', '6nN2EglOqCM', 'geral'),
  video('Aula 02 — Dinâmica: 1ª Lei de Newton (Lei da Inércia)', 'EF-SLtRmBb8', 'geral'),
]

export function getVideosByCategory(category: SeedVideoItem['category']): SeedVideoItem[] {
  return VERIFIED_YOUTUBE_VIDEOS.filter((item) => item.category === category)
}
