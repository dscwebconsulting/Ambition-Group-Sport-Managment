import type { ImageMetadata } from 'astro';

import franckKessie from '../../assets/source/players/franck-kessie.png';
import kouameAutonne from '../../assets/source/players/kouame-autonne.png';
import jonathanNgockItaleng from '../../assets/source/players/jonathan-ngock-italeng.png';
import tianVarmazPlava from '../../assets/source/players/tian-varmaz-plava.png';
import lennySylla from '../../assets/source/players/lenny-sylla.webp';
import bradleyTshiteya from '../../assets/source/players/bradley-tshiteya.webp';
import koneSamba from '../../assets/source/players/kone-samba.png';
import mamadouKone from '../../assets/source/players/mamadou-kone.png';

import logoMain from '../../assets/source/brand/logo-design-removebg.png';
import logoAlt from '../../assets/source/brand/logo-ambition-group-2.png';
import heroCover from '../../assets/source/brand/ambition-group-hero.png';

import sylvainPhoto from '../../assets/source/team/sylvain-or-staff-home.webp';
import serviceImg1 from '../../assets/source/services/design-sans-titre.webp';
import serviceImg2 from '../../assets/source/services/design-sans-titre-presentation-2.webp';
import serviceImg3 from '../../assets/source/services/design-sans-titre-presentation-3.webp';
import serviceImg4 from '../../assets/source/services/image-sans.webp';
import can2023Photo from '../../assets/source/blog/can-2023-or-blog-1.jpeg';

export const playerImages: Record<string, ImageMetadata> = {
  'franck-kessie': franckKessie,
  'kouame-autonne': kouameAutonne,
  'jonathan-ngock-italeng': jonathanNgockItaleng,
  'tian-varmaz-plava': tianVarmazPlava,
  'lenny-sylla': lennySylla,
  'bradley-tshiteya': bradleyTshiteya,
  'kone-samba': koneSamba,
  'mamadou-kone': mamadouKone,
};

export const brandImages = {
  logoMain,
  logoAlt,
  heroCover,
};

export const serviceImages: Record<string, ImageMetadata> = {
  'athletic-representation': serviceImg1,
  'career-management': serviceImg2,
  'legal-financial-support': serviceImg3,
  'marketing-image-rights': serviceImg4,
};

export const editorialImages = {
  sylvainPhoto,
  can2023Photo,
};
