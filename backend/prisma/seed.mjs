import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const DEMO_QUIZ_ID = '22222222-2222-4222-8222-222222222222';
const DEMO_ROOM_ID = '33333333-3333-4333-8333-333333333333';

const QUESTIONS = [
  {
    id: '22222222-0000-4000-8000-000000000001',
    position: 1,
    prompt: 'Â¿CuÃ¡l es el planeta mÃ¡s grande del sistema solar?',
    options: ['Saturno', 'JÃºpiter', 'Neptuno', 'Tierra'],
    correct_index: 1,
  },
  {
    id: '22222222-0000-4000-8000-000000000002',
    position: 2,
    prompt: 'Â¿QuiÃ©n pintÃ³ "La noche estrellada"?',
    options: ['Claude Monet', 'Pablo Picasso', 'Vincent van Gogh', 'Salvador DalÃ­'],
    correct_index: 2,
  },
  {
    id: '22222222-0000-4000-8000-000000000003',
    position: 3,
    prompt: 'Â¿CuÃ¡nto es 7 Ã— 8?',
    options: ['54', '56', '58', '64'],
    correct_index: 1,
  },
  {
    id: '22222222-0000-4000-8000-000000000004',
    position: 4,
    prompt: 'Â¿CuÃ¡l es el rÃ­o mÃ¡s largo del mundo?',
    options: ['Nilo', 'Amazonas', 'YangtsÃ©', 'Misisipi'],
    correct_index: 1,
  },
  {
    id: '22222222-0000-4000-8000-000000000005',
    position: 5,
    prompt: 'Â¿En quÃ© aÃ±o llegÃ³ el ser humano a la Luna?',
    options: ['1965', '1969', '1972', '1958'],
    correct_index: 1,
  },
  {
    id: '22222222-0000-4000-8000-000000000006',
    position: 6,
    prompt: 'Â¿CuÃ¡l es la capital de Australia?',
    options: ['SÃ­dney', 'Melbourne', 'Canberra', 'Brisbane'],
    correct_index: 2,
  },
  {
    id: '22222222-0000-4000-8000-000000000007',
    position: 7,
    prompt: 'Â¿QuÃ© gas respiran principalmente las plantas para la fotosÃ­ntesis?',
    options: ['OxÃ­geno', 'NitrÃ³geno', 'DiÃ³xido de carbono', 'HidrÃ³geno'],
    correct_index: 2,
  },
  {
    id: '22222222-0000-4000-8000-000000000008',
    position: 8,
    prompt: 'Â¿CuÃ¡ntos lados tiene un hexÃ¡gono?',
    options: ['5', '6', '7', '8'],
    correct_index: 1,
  },
  {
    id: '22222222-0000-4000-8000-000000000009',
    position: 9,
    prompt: 'Â¿CuÃ¡l es el ocÃ©ano mÃ¡s grande?',
    options: ['AtlÃ¡ntico', 'Ãndico', 'PacÃ­fico', 'Ãrtico'],
    correct_index: 2,
  },
  {
    id: '22222222-0000-4000-8000-000000000010',
    position: 10,
    prompt: 'Â¿QuiÃ©n escribiÃ³ "Don Quijote de la Mancha"?',
    options: ['Lope de Vega', 'Miguel de Cervantes', 'Federico GarcÃ­a Lorca', 'Jorge Luis Borges'],
    correct_index: 1,
  },
];

async function main() {
  const email = process.env.DEMO_TEACHER_EMAIL ?? 'docente@demo.com';
  const password = process.env.DEMO_TEACHER_PASSWORD ?? 'demo1234';
  const passwordHash = await bcrypt.hash(password, 10);

  const teacher = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: 'DOCENTE' },
    create: { email, passwordHash, role: 'DOCENTE' },
  });

  await prisma.quiz.upsert({
    where: { id: DEMO_QUIZ_ID },
    update: { host_id: teacher.id, title: 'Demo: Conocimientos Generales' },
    create: {
      id: DEMO_QUIZ_ID,
      host_id: teacher.id,
      title: 'Demo: Conocimientos Generales',
      description: 'Cuestionario de prueba con 10 preguntas listas para jugar.',
    },
  });

  for (const question of QUESTIONS) {
    const row = {
      quiz_id: DEMO_QUIZ_ID,
      position: question.position,
      prompt: question.prompt,
      options: question.options,
      correct_index: question.correct_index,
      time_limit_seconds: 20,
    };

    await prisma.question.upsert({
      where: { id: question.id },
      update: row,
      create: { id: question.id, ...row },
    });
  }

  const room = await prisma.room.upsert({
    where: { code: 'DEMO24' },
    update: {
      quiz_id: DEMO_QUIZ_ID,
      status: 'lobby',
      current_question: 0,
      question_started_at: null,
      show_leaderboard: false,
    },
    create: {
      id: DEMO_ROOM_ID,
      quiz_id: DEMO_QUIZ_ID,
      code: 'DEMO24',
      status: 'lobby',
    },
  });

  // La sala demo arranca limpia en cada seed.
  await prisma.answer.deleteMany({ where: { room_id: room.id } });
  await prisma.player.deleteMany({ where: { room_id: room.id } });

  console.log(`Docente demo: ${email}`);
  console.log(`Cuestionario demo: ${DEMO_QUIZ_ID} (${QUESTIONS.length} preguntas)`);
  console.log(`Sala demo: DEMO24 (${room.id}) en lobby`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
