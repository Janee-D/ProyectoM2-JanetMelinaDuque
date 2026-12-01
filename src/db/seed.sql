INSERT INTO authors (name, email, bio) VALUES
  ('Karl Lagerfeld', 'karl.lagerfeld@atelier-paris.fr', 'Diseñador de moda, fotógrafo y director creativo alemán. Conocido por reinventar casas históricas como Chanel y Fendi con una mirada contemporánea.'),
  ('Iris van Herpen', 'iris@vanherpen-studio.nl', 'Diseñadora neerlandesa pionera en la fusión de la alta costura tradicional con tecnología de impresión 3D, arquitectura y materiales cinéticos.'),
  ('Alexander McQueen', 'lee.mcqueen@savilerow-archive.co.uk', 'Diseñador británico reconocido por su sastrería impecable, su enfoque teatral en las pasarelas y la exploración de la historia y la naturaleza en cada colección.');

INSERT INTO posts (title, content, author_id, published) VALUES
  ('La evolución del traje de tweed en la sastrería moderna', 'El tweed nunca debe verse rígido ni antiguo. Al aligerar la estructura interna y jugar con nuevas proporciones en los hombros y las mangas, una silueta clásica vuelve a sentirse completamente actual.', 1, true),
  ('El boceto rápido como punto de partida de una colección', 'Antes de tocar una tela o armar una toile en el maniquí, la idea tiene que funcionar en tres trazos sobre el papel. El dibujo inmediato captura la actitud de la prenda antes de pensar en la técnica.', 1, true),
  ('Notas para el desfile Crucero: paleta en blanco y negro', 'Borrador interno: revisar los contrastes de texturas entre el crepé de seda mate y el charol brillante para las salidas de noche. Falta confirmar el orden de cierre.', 1, false),
  ('Impresión 3D y movimiento orgánico en la alta costura', 'Trabajar junto a arquitectos y científicos nos permite crear estructuras flexibles que reaccionan al movimiento del cuerpo como si fueran una segunda piel esculpida por el aire o el agua.', 2, true),
  ('La sastrería como estructura teatral', 'Un corte preciso cambia la forma en que una prenda se mueve en la pasarela. La sastrería bien resuelta sostiene la puesta en escena de toda una colección.', 3, true);
  