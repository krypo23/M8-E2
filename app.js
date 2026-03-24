const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000


//aqui reutilziacion del codigo de la clase xd
app.use(fileUpload({
    useTempFiles: true,           // Habilita el uso de archivos temporales en lugar de mantenerlos en memoria
    tempFileDir: '/tmp/',         // Directorio para los archivos temporales (importante en producción)
    createParentPath: true,       // Crea la carpeta de destino si no existe
    limits: { fileSize: 5 * 1024 * 1024 }, // Límite de tamaño de archivo (ej. 5MB)
    safeFileNames: true,          // Elimina caracteres extraños de los nombres de archivo
    preserveExtension: true       // Conserva la extensión del archivo original
}));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const uploadsDir = path.join(__dirname, '/uploads/avatars/');
if (!fs.existsSync(uploadsDir)){
    fs.mkdirSync(uploadsDir);
}

app.post('/upload/avatar/:userId', async (req, res) => {
    try {
    if(!req.files || Object.keys(req.files).length === 0|| !req.files.avatar){
        return res.status(400).json({error:'No se ha seleccionado ningún archivo.'});
    }
    const archivo = req.files.avatar;
    const idUsuario = req.params.userId;
        // 2. Validando extensiones permitidas
        const extension = path.extname(archivo.name).toLowerCase();
        const extensionesPermitidas = ['.png', '.jpg', '.jpeg', '.gif'];
        if (!extensionesPermitidas.includes(extension)) {
            return res.status(400).json({ 
                error: 'Extensión no permitida.',
                permitidas: extensionesPermitidas.join(', ')
            });
        }
     const nombreArchivo = `${idUsuario}${extension}`;
  
     const uploadPath = path.join(__dirname, './uploads/avatars/', nombreArchivo);

     //ruta del archivo
     console.log('Guardando archivo exactamente en:', uploadPath);
             // 4. Moviendo el archivo a su ubicación final usando la promesa
    await archivo.mv(uploadPath);
    res.json({ 
        status: 'success',
        message: '¡Archivo subido correctamente!',
        fileName: nombreArchivo,
        path: `/uploads/avatars/${nombreArchivo}`
    });

    }catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al subir el archivo.' });
    }    
    
});

app.listen(port,()=>{
    console.log('Servidor corriendo en http://localhost:3000: ',port)
})