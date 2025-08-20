// Import necessary components from Material-UI
import { Box, CssBaseline } from '@mui/material';
import Header from './components/Header';

function App() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <CssBaseline />
      {/* Sidebar will go here */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header />
        <Box component="main" sx={{ p: 3, flex: 1 }}>
          {/* Main content will go here */}
        </Box>
      </Box>
    </Box>
  );
}

export default App;