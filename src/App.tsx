import { useState } from 'react'
import './App.css'
import { Button, Grid, GridItem, FileUpload, Image, Box} from "@chakra-ui/react"
import { HiUpload } from "react-icons/hi";
import { Provider } from './components/ui/provider'
function App() {

  // select image and mask for forward pass
  const [image, setImage] = useState<File | null>(null);
  const [mask, setMask] = useState<File | null>(null);
  const [currentLayer, setCurrentLayer] = useState<number>(1);
  const [featureMaps, setFeatureMaps] = useState<File | null>(null);

  // ResNet50
  const nr_layers = 50;

  // function to handle image upload and set image and mask state
  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (files?.length !== 2) { 
      return;
    }
    const image = files[0];
    const mask = files[1];
    setImage(image);
    setMask(mask);
  }

  // send image and mask to python backend server for forward pass and receive feature maps for current layer
  const handleImageForwardPass = async(image : File | null, mask: File | null, currentLayer: number ) => {

    const formData = new FormData();
    formData.append('image', image as Blob);
    formData.append('mask', mask as Blob);
    formData.append('layer', currentLayer.toString());

    console.log('sending image and mask to backend for forward pass');

    const response = await fetch('http://localhost:3000/', {
    method: 'POST',
    body: formData,
    });
    
    const data = await response.json();
    console.log('received response from backend:', data);
    setFeatureMaps(data.feature_maps);
  }


  return (

    <>
    <Provider>
    {/* start grid for UI elements */}
    <Grid gapY={0} height="100vh" width={"100vw"} templateRows="repeat(5, 1fr)" templateColumns="repeat(4, 1fr)" gap={10}>

    <GridItem rowStart={1} rowEnd={1} colStart={1} colEnd={4}> 
      <h1>Inspect ResNet50 Features</h1>
    </GridItem>

    <GridItem colStart={1} colEnd={1} rowStart={2} rowEnd={4}>

      <h3>Upload two files for forward pass: <br/> Image (1) and Mask (2)</h3>

      {/* File upload component for image and mask upload */}
      <FileUpload.Root maxFiles={2} accept={["image/png/jpg"]}>
        <FileUpload.HiddenInput onChange={(e) => handleImageUpload(e)}/>
          <FileUpload.Trigger asChild>
            <Button marginLeft={"10vw"} marginRight={"10vw"} background={"gray.200"} variant="outline" size="md">
              <HiUpload /> Upload Files
            </Button>
          </FileUpload.Trigger>
        <FileUpload.List />
      </FileUpload.Root>

      <Image 
        marginLeft={"9vw"} 
        marginRight={"10vw"}
        marginTop={"10px"}
        boxSize="200px"
        objectFit="cover"
        src={image ? URL.createObjectURL(image) : undefined}
        alt="Image"
        border={"1px solid black"}
      />

      <h2>CNN layer {currentLayer}:</h2>

      <Box marginLeft={"2vw"} marginTop={"10px"}  justifyContent={"center"}>

        <Button margin={"10px"} width="100px" background={"blue.400"} color={"white"} variant="solid" size="sm" onClick={() => currentLayer == 0 ? 0 : setCurrentLayer(currentLayer - 1)}>
          Previous
        </Button>

        <Button margin={"10px"} width="100px" background={"blue.400"} color={"white"} variant="solid" size="sm" onClick={() => currentLayer == nr_layers ? nr_layers :setCurrentLayer(currentLayer + 1)}>
          Next
        </Button>

        <Button margin={"10px"} background={"green.400"} color={"white"} variant="solid" size="md" onClick={() => handleImageForwardPass(image, mask,currentLayer)}> 
          Forward Pass
        </Button>

      </Box>


    </GridItem>

    <GridItem colStart={2} colSpan={3} rowStart={2} rowEnd={8}>
      <Image
        boxSize="500px"
        objectFit="cover"
        src={featureMaps ? URL.createObjectURL(featureMaps) : undefined}
        alt="Feature Map"
        border={"1px solid black"}
      />
    </GridItem>
    
    </Grid>
   
    </Provider>
    
    </>

  )
}

export default App