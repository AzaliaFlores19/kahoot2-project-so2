import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const DEFAULT_EMAIL = 'docente@hootka.com';
const DEFAULT_PASSWORD = 'pass123';
const SAMPLE_QUIZ_TITLE = 'Cuestionario de prueba';

const SAMPLE_QUESTIONS = [
  {
    position: 1,
    prompt: '¿Cuál es el planeta más grande del sistema solar?',
    options: ['Saturno', 'Júpiter', 'Neptuno', 'Tierra'],
    correct_index: 1,
  },
  {
    position: 2,
    prompt: '¿Quién pintó "La noche estrellada"?',
    options: ['Claude Monet', 'Pablo Picasso', 'Vincent van Gogh', 'Salvador Dalí'],
    correct_index: 2,
  },
  {
    position: 3,
    prompt: '¿Cuánto es 7 × 8?',
    options: ['54', '56', '58', '64'],
    correct_index: 1,
  },
  {
    position: 4,
    prompt: '¿Cuál es el río más largo del mundo?',
    options: ['Nilo', 'Amazonas', 'Yangtsé', 'Misisipi'],
    correct_index: 1,
  },
  {
    position: 5,
    prompt: '¿En qué año llegó el ser humano a la Luna?',
    options: ['1965', '1969', '1972', '1958'],
    correct_index: 1,
  },
  {
    position: 6,
    prompt: '¿Cuál es la capital de Australia?',
    options: ['Sídney', 'Melbourne', 'Canberra', 'Brisbane'],
    correct_index: 2,
  },
  {
    position: 7,
    prompt: '¿Qué gas respiran las plantas para la fotosíntesis?',
    options: ['Oxígeno', 'Nitrógeno', 'Dióxido de carbono', 'Hidrógeno'],
    correct_index: 2,
  },
  {
    position: 8,
    prompt: '¿Cuántos lados tiene un hexágono?',
    options: ['5', '6', '7', '8'],
    correct_index: 1,
  },
  {
    position: 9,
    prompt: '¿Cuál es el océano más grande?',
    options: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'],
    correct_index: 2,
  },
  {
    position: 10,
    prompt: '¿Quién escribió "Don Quijote de la Mancha"?',
    options: [
      'Lope de Vega',
      'Miguel de Cervantes',
      'Federico García Lorca',
      'Jorge Luis Borges',
    ],
    correct_index: 1,
  },
];

async function main() {
  const email = process.env.SEED_TEACHER_EMAIL ?? DEFAULT_EMAIL;
  const password = process.env.SEED_TEACHER_PASSWORD ?? DEFAULT_PASSWORD;

  if (password.length < 6) {
    throw new Error('La contraseña del docente debe tener al menos 6 caracteres.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const teacher = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: 'DOCENTE' },
    create: { email, passwordHash, role: 'DOCENTE' },
  });

  console.log(`Docente listo: ${teacher.email} (id ${teacher.id})`);

  if (process.env.SEED_SAMPLE_QUIZ === '1') {
    let quiz = await prisma.quiz.findFirst({
      where: { host_id: teacher.id, title: SAMPLE_QUIZ_TITLE },
    });

    if (!quiz) {
      quiz = await prisma.quiz.create({
        data: {
          host_id: teacher.id,
          title: SAMPLE_QUIZ_TITLE,
          description: 'Cuestionario de 10 preguntas para probar la partida.',
          questions: {
            create: SAMPLE_QUESTIONS.map((question) => ({
              ...question,
              time_limit_seconds: 20,
            })),
          },
        },
      });
      console.log(`Quiz de ejemplo creado: ${quiz.id}`);
    } else {
      console.log(`Quiz de ejemplo ya existía: ${quiz.id}`);
    }
  }

  console.log('');
  console.log('Acceso del docente:');
  console.log(`  correo: ${email}`);
  console.log(`  contraseña: ${password}`);
  console.log('');
  console.log('Cámbiala antes de la demostración si el repositorio es público.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
