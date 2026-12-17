import Image from "next/image";
import { Star } from "lucide-react";
import s from "./HomePage.module.css";

export function HomeBrand(){
  return <span className={s.logo}>
    <span><Image src="/home/logo.webp" width={500} height={129} priority alt="" unoptimized/></span>
    <b>Math <em>Stars</em></b><Star size={17} strokeWidth={2.6} fill="#ffcf39"/>
  </span>;
}

export function PipLandscape(){
  return <picture className={s.landscape}>
    <source media="(max-width: 700px)" srcSet="/home/pip-phone.webp"/>
    <Image alt="" width={2020} height={778} src="/home/pip-hills.webp" loading="eager" fetchPriority="high" unoptimized/>
  </picture>;
}
