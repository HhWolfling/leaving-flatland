import {solvePendantDrop} from './capillary.mjs';
self.onmessage = ({data}) => {
  try {self.postMessage({id: data.id, result: solvePendantDrop(data.params)});}
  catch (error) {self.postMessage({id: data.id, error: error.message});}
};
