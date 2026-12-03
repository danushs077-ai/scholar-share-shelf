CREATE TABLE public.notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
  subject text NOT NULL CHECK (subject IN ('C Programming','Mathematics','Physics','Chemistry','English')),
  semester smallint NOT NULL CHECK (semester BETWEEN 1 AND 8),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 600),
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_size integer NOT NULL DEFAULT 0,
  uploader_id uuid,
  uploader_name text NOT NULL DEFAULT 'Student',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notes_created_at_idx ON public.notes (created_at DESC);
CREATE INDEX notes_uploader_id_idx ON public.notes (uploader_id);

GRANT SELECT ON public.notes TO anon, authenticated;
GRANT INSERT ON public.notes TO authenticated;
GRANT ALL ON public.notes TO service_role;

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read notes" ON public.notes
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Signed-in students add their own notes" ON public.notes
  FOR INSERT TO authenticated
  WITH CHECK (
    uploader_id = (select auth.uid())
    AND file_path LIKE ((select auth.uid())::text || '/%')
  );

CREATE POLICY "Anyone can read note files" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'notes');

CREATE POLICY "Signed-in students upload note files to their folder" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'notes'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

INSERT INTO public.notes (title, subject, semester, description, file_path, file_name, file_size, uploader_name, created_at) VALUES
('Pointers and Dynamic Memory Allocation', 'C Programming', 1, 'Pointer basics, pointer arithmetic, malloc/calloc/free and the most common memory mistakes, with short code examples.', 'samples/c-pointers.pdf', 'c-pointers.pdf', 0, 'Arjun Mehta', now() - interval '1 day'),
('Arrays, Strings and Functions – Unit 2', 'C Programming', 2, 'One- and two-dimensional arrays, string library functions, call by value vs call by reference, and recursion.', 'samples/c-arrays-strings.pdf', 'c-arrays-strings.pdf', 0, 'Sneha Iyer', now() - interval '6 days'),
('Data Structures in C: Linked Lists, Stacks and Queues', 'C Programming', 3, 'Implementation notes for singly linked lists, array and linked stacks, circular queues, with time complexity tables.', 'samples/c-data-structures.pdf', 'c-data-structures.pdf', 0, 'Rahul Verma', now() - interval '12 days'),
('Engineering Mathematics I: Differential Calculus', 'Mathematics', 1, 'Limits, successive differentiation, Leibniz theorem, Taylor and Maclaurin series, maxima and minima.', 'samples/math-differential-calculus.pdf', 'math-differential-calculus.pdf', 0, 'Priya Nair', now() - interval '2 days'),
('Laplace Transforms – Formulas and Solved Problems', 'Mathematics', 3, 'Standard transform table, shifting theorems, inverse transforms by partial fractions and solving ODEs.', 'samples/math-laplace-transforms.pdf', 'math-laplace-transforms.pdf', 0, 'Karthik Raj', now() - interval '9 days'),
('Probability and Statistics Formula Sheet', 'Mathematics', 4, 'Binomial, Poisson and normal distributions, mean and variance, correlation and regression in one quick sheet.', 'samples/math-probability-statistics.pdf', 'math-probability-statistics.pdf', 0, 'Ananya Sharma', now() - interval '15 days'),
('Numerical Methods: Root Finding and Interpolation', 'Mathematics', 6, 'Bisection, Newton-Raphson, Newton forward/backward interpolation, trapezoidal and Simpson rules.', 'samples/math-numerical-methods.pdf', 'math-numerical-methods.pdf', 0, 'Vikram Reddy', now() - interval '21 days'),
('Linear Algebra and Optimization Techniques', 'Mathematics', 8, 'Eigenvalues, diagonalisation, linear programming by the simplex method and the transportation problem.', 'samples/math-linear-algebra-optimization.pdf', 'math-linear-algebra-optimization.pdf', 0, 'Divya Menon', now() - interval '27 days'),
('Quantum Mechanics: Wave–Particle Duality', 'Physics', 2, 'de Broglie hypothesis, Heisenberg uncertainty principle, Schrödinger equation and particle in a box.', 'samples/physics-quantum-mechanics.pdf', 'physics-quantum-mechanics.pdf', 0, 'Rohan Das', now() - interval '3 days'),
('Semiconductor Physics and Devices', 'Physics', 3, 'Energy bands, intrinsic and extrinsic semiconductors, PN junction, Hall effect and LED working.', 'samples/physics-semiconductors.pdf', 'physics-semiconductors.pdf', 0, 'Meera Pillai', now() - interval '17 days'),
('Electrochemistry and Corrosion', 'Chemistry', 1, 'Electrode potential, Nernst equation, batteries, types of corrosion and methods of prevention.', 'samples/chem-electrochemistry.pdf', 'chem-electrochemistry.pdf', 0, 'Aditya Kulkarni', now() - interval '4 days'),
('Polymer Chemistry and Engineering Materials', 'Chemistry', 2, 'Addition and condensation polymerisation, thermoplastics vs thermosets, and important engineering polymers.', 'samples/chem-polymers.pdf', 'chem-polymers.pdf', 0, 'Fatima Khan', now() - interval '19 days'),
('Technical Communication and Report Writing', 'English', 5, 'Structure of a technical report, abstract writing, formal emails and common grammar errors to avoid.', 'samples/english-technical-communication.pdf', 'english-technical-communication.pdf', 0, 'Nikhil Joshi', now() - interval '8 days'),
('Presentation and Interview Skills', 'English', 7, 'Planning a presentation, group discussion tips, HR interview questions and résumé checklist for placements.', 'samples/english-interview-skills.pdf', 'english-interview-skills.pdf', 0, 'Lakshmi Suresh', now() - interval '24 days');