import React from 'react';
import {Composition} from 'remotion';
import {Teaser} from './Teaser';
import data from '../public/words.json';
export const Root: React.FC = () => (
  <Composition id="Teaser" component={Teaser} width={1080} height={1920} fps={30}
    durationInFrames={Math.ceil((data.dur + 1.2) * 30)} />
);
