export interface Project {
  id: string;
  title: string;
  kind: string;
  description: string;
  href: string;
  cta: string;
  image: string;
  imageAlt: string;
  external?: boolean;
}

export const projects: Project[] = [
  {
    id: 'track-record',
    title: 'Track Record',
    kind: 'Game',
    description:
      'A short browser game about how physicists identify particles they can never see. Measure the bend, count the clusters, and name the particle.',
    href: '/track-record/',
    cta: 'Play the game',
    image: '/projects/track-record.jpg',
    imageAlt: 'Track Record game: three particle tracks labeled pion, kaon and proton.',
  },
  {
    id: 'physpy',
    title: 'PhysPy',
    kind: 'Open-source code',
    description:
      'A Python toolkit for computational physics. Every solver is checked against exact results, such as closed-form solutions and conservation laws.',
    href: 'https://github.com/sid-selvaraj/physpy',
    cta: 'View on GitHub',
    image: '/projects/physpy.svg',
    imageAlt: 'A quantum wavepacket inside a Gaussian envelope.',
    external: true,
  },
  {
    id: 'particle-explorer',
    title: 'Particle Physics Explorer',
    kind: 'Simulation',
    description:
      'Explore the Standard Model, drag particles into Feynman diagrams, and quiz yourself on the fundamental building blocks of matter.',
    href: '/simulations/particle-physics',
    cta: 'Open simulation',
    image: '/projects/particle-explorer.jpg',
    imageAlt: 'Particle Physics Explorer showing quarks, leptons and gauge bosons.',
  },
  {
    id: 'lstm',
    title: 'LSTM Stock Price Prediction',
    kind: 'Simulation',
    description:
      'A neural network that forecasts stock prices with Long Short-Term Memory layers. Enter a ticker to see its predictions.',
    href: '/simulations/stock-price',
    cta: 'Open simulation',
    image: '/projects/lstm.svg',
    imageAlt: 'Two overlapping line charts, actual and predicted prices.',
  },
];

export const featured = {
  main: projects[0],
  secondary: projects[1],
};
