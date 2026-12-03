import { BookOpen, Box } from 'lucide-react';
import type { Mode } from '../mode/resolveMode.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

interface Props {
  mode: Mode;
  onChoose: (mode: Mode) => void;
}

/** ปุ่มลอยสลับระหว่างโลก 3D กับโหมดอ่านเร็ว */
export default function ModeSwitch({ mode, onChoose }: Props) {
  const { t } = useLanguage();
  const inWorld = mode === 'world';
  const Icon = inWorld ? BookOpen : Box;

  return (
    <button
      type="button"
      onClick={() => onChoose(inWorld ? 'quick' : 'world')}
      className={`button fixed z-10 cursor-pointer border border-line bg-white/90 shadow-lg shadow-ink/10 backdrop-blur-xl hover:text-accent ${
        inWorld ? 'top-[7.75rem] left-3 sm:top-[4.75rem]' : 'right-3 bottom-3'
      }`}
    >
      <Icon aria-hidden="true" size={18} />
      {t(inWorld ? 'mode.quick' : 'mode.world')}
    </button>
  );
}
