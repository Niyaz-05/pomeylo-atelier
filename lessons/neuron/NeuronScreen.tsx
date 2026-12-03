import { useState } from 'react';
import type { ScreenProps } from '../../src/engine/types';
import { LabelList, Screen } from '../../src/engine/ui/parts';
import { NEURON, NEURON_NOTE } from './content';
import { Neuron3D } from './Neuron3D';

export function NeuronScreen({ page, webgl }: ScreenProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <Screen page={page}
      caption={webgl ? NEURON_NOTE : 'The 3D model needs a newer browser. This is a real nerve cell; the parts are listed.'}
      stage={webgl ? <Neuron3D chosen={chosen} onChoose={setChosen} /> : <div className="photo"><img className="fallback" src="/img/motor.webp" alt="A real nerve cell from a spinal cord" /></div>}
      top={<p className="small">A message goes: dendrites → cell body → axon → synapse.</p>}
      parts={[{ name: 'Parts', body: <LabelList labels={NEURON} chosen={chosen} onChoose={setChosen} /> }]} />
  );
}
