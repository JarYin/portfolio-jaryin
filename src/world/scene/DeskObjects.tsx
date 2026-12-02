/**
 * รูปทรงชั่วคราวของวัตถุบนโต๊ะ (เฟส 2) หนึ่ง component ต่อหนึ่งชิ้นในโมเดล
 * ใช้ต่อจนกว่าชิ้นนั้นจะอยู่ใน deliveredPieces และใช้แทนทั้งชุดระหว่างโหลดหรือเมื่อโหลดโมเดลไม่สำเร็จ
 */
import { competition, jobs, profile } from '../../content/portfolio.ts';
import type { Language, Project } from '../../content/types.ts';
import { surfaces } from '../model/pieces.ts';
import { deskLayout, type Vector } from '../poses.ts';
import { colors } from './palette.ts';
import { Block, Clay, Drift, Hotspot, Picture } from './parts.tsx';

export function Desk() {
  return (
    <group>
      <Block size={[10, 0.36, 4.6]} radius={0.16} color={colors.white} position={[0.1, -0.18, 0.1]} />
      <Block size={[9.4, 0.22, 4]} radius={0.1} color={colors.sky} position={[0.1, -0.46, 0.1]} />
    </group>
  );
}

export function Computer({ image, onSelect }: { image: Project['image']; onSelect: () => void }) {
  return (
    <Hotspot position={deskLayout.computer} onSelect={onSelect}>
      <Block size={[1.4, 0.14, 0.85]} color={colors.sky} position={[0, 0.07, 0]} />
      <Block size={[0.36, 0.55, 0.28]} color={colors.sky} position={[0, 0.34, -0.05]} />
      <Block size={[2.6, 1.76, 0.42]} radius={0.2} color={colors.sky} position={[0, 1.43, 0]} />
      <Block size={[2.42, 1.54, 0.08]} radius={0.04} color={colors.navy} position={[0, 1.45, 0.19]} />
      <Picture src={image.src} imageSize={image} size={surfaces['computer-screen'].size} position={[0, 1.45, 0.236]} />
      <mesh position={[1.05, 0.62, 0.22]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial color={colors.blue} />
      </mesh>

      {/* คีย์บอร์ดและเมาส์ */}
      <group position={[-0.1, 0, 1.15]}>
        <Block size={[1.9, 0.12, 0.66]} color={colors.white} position={[0, 0.06, 0]} />
        {[-0.18, 0, 0.18].map((z) => (
          <Block key={z} size={[1.7, 0.05, 0.12]} radius={0.02} color={colors.mist} position={[0, 0.13, z]} />
        ))}
      </group>
      <Block size={[0.32, 0.14, 0.48]} radius={0.07} color={colors.blue} position={[1.3, 0.07, 1.15]} />
    </Hotspot>
  );
}

export function Notebook({ onSelect }: { onSelect: () => void }) {
  return (
    <Hotspot position={deskLayout.notebook} rotation={[0, 0.22, 0]} onSelect={onSelect}>
      <Block size={[1.72, 0.1, 1.42]} radius={0.04} color={colors.blue} position={[0, 0.05, 0]} />
      {[-0.4, 0.4].map((x) => (
        <group key={x} position={[x, 0.13, 0]}>
          <Block size={[0.76, 0.08, 1.28]} radius={0.03} color={colors.white} />
          {[-0.36, -0.12, 0.12, 0.36].map((z) => (
            <Block key={z} size={[0.54, 0.012, 0.05]} radius={0.005} color={colors.sky} position={[0, 0.045, z]} />
          ))}
        </group>
      ))}
      <mesh position={[1.02, 0.07, 0.08]} rotation={[Math.PI / 2, 0, -0.18]}>
        <capsuleGeometry args={[0.055, 0.95, 8, 16]} />
        <Clay color={colors.navy} />
      </mesh>
    </Hotspot>
  );
}

export function ServerRack({ onSelect }: { onSelect: () => void }) {
  return (
    <Hotspot position={deskLayout.rack} onSelect={onSelect}>
      <Block size={[1.3, 2.15, 0.9]} radius={0.14} color={colors.white} position={[0, 1.08, 0]} />
      {[0.38, 0.84, 1.3, 1.76].map((y, row) => (
        <group key={y} position={[0, y, 0.45]}>
          <Block size={[1.06, 0.34, 0.08]} radius={0.04} color={colors.mist} />
          <Block size={[0.42, 0.06, 0.03]} radius={0.01} color={colors.navy} position={[-0.2, 0, 0.05]} />
          {[0.22, 0.36].map((x, light) => (
            <mesh key={x} position={[x, 0, 0.055]}>
              <sphereGeometry args={[0.038, 12, 12]} />
              <meshBasicMaterial color={(row + light) % 3 === 0 ? '#34c759' : colors.blue} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
    </Hotspot>
  );
}

const frames = {
  'frame-competition': { certificate: competition.certificate, position: deskLayout.frameLeft, turn: 0.2 },
  'frame-internship': { certificate: jobs.find((job) => job.certificate)?.certificate, position: deskLayout.frameRight, turn: -0.28 },
};

export function Frame({ name, onSelect }: { name: keyof typeof frames; onSelect: () => void }) {
  const { certificate, position, turn } = frames[name];
  if (!certificate) return null;
  const [width, height] = surfaces[`${name}-picture`].size;
  return (
    <Hotspot position={position} rotation={[0, turn, 0]} onSelect={onSelect}>
      <group position={[0, height / 2 + 0.07, 0]} rotation={[-0.1, 0, 0]}>
        <Block size={[width + 0.14, height + 0.14, 0.1]} radius={0.04} color={colors.white} />
        <Picture src={certificate.image} imageSize={certificate} size={[width, height]} position={[0, 0, 0.056]} />
      </group>
    </Hotspot>
  );
}

export function Phone({ language, onSelect }: { language: Language; onSelect: () => void }) {
  const sheet = profile.resume[language];
  return (
    <Hotspot position={deskLayout.phone} rotation={[0, 0.12, 0]} onSelect={onSelect}>
      <Block size={[0.62, 0.12, 0.42]} radius={0.05} color={colors.sky} position={[0, 0.06, 0]} />
      <group position={[0, 0.62, 0]} rotation={[-0.16, 0, 0]}>
        <Block size={[0.62, 1.08, 0.1]} radius={0.05} color={colors.navy} />
        {/* หน้าจอแสดงส่วนบนของใบเรซูเม่ */}
        <Picture src={sheet.image} imageSize={sheet} size={surfaces['phone-screen'].size} position={[0, 0, 0.056]} />
      </group>
    </Hotspot>
  );
}

export function Cloud({ onSelect, still }: { onSelect: () => void; still: boolean }) {
  const puffs: [Vector, number][] = [
    [[0, 0, 0], 0.46],
    [[0.46, -0.1, 0], 0.34],
    [[-0.46, -0.1, 0], 0.32],
    [[0.14, 0.24, -0.08], 0.32],
  ];

  return (
    <Hotspot position={deskLayout.cloud} onSelect={onSelect}>
      <Drift still={still}>
        {puffs.map(([position, radius]) => (
          <mesh key={position.join()} position={position}>
            <sphereGeometry args={[radius, 32, 24]} />
            <Clay color="#eaf1ff" />
          </mesh>
        ))}
      </Drift>
    </Hotspot>
  );
}
