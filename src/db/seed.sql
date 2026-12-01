INSERT INTO authors (name, email, bio) VALUES
  ('Karl Lagerfeld', 'karl.lagerfeld@atelier-paris.fr', 'Diseñador de moda, fotógrafo y director creativo alemán...'),
  ('Iris van Herpen', 'iris@vanherpen-studio.nl', 'Diseñadora neerlandesa pionera en la fusión...'),
  ('Alexander McQueen', 'lee.mcqueen@savilerow-archive.co.uk', 'Diseñador británico reconocido por su sastrería impecable...'),
  ('Issey Miyake', 'issey@miyake-design.jp', 'Diseñador japonés conocido por su investigación de tejidos, los plisados y la idea de una prenda hecha con una sola pieza de tela.');

INSERT INTO posts (title, content, author_id, published) VALUES
  ('La evolución del traje de tweed en la sastrería moderna', '...', 1, true),
  ('El boceto rápido como punto de partida de una colección', '...', 1, true),
  ('Notas para el desfile Crucero: paleta en blanco y negro', '...', 1, false),
  ('Impresión 3D y movimiento orgánico en la alta costura', '...', 2, true),
  ('El plisado como arquitectura del movimiento', 'Un plisado bien pensado no decora la prenda: la hace respirar. La tela se pliega antes de ser cortada y el cuerpo termina de darle forma al caminar.', 4, true);