const http = require('http'); //подключение модуля для работы с http протоколом (нужен нам для создания сервера)
const fs = require('fs'); // подключение модуля для работы с файловой системой (нужен нам для чтения файлов)
const path = require('path'); // формирует корректный путь
const { url } = require("inspector");

const PORT = 3000;


const server = http.createServer((req, res) => {
    console.log('Server request');

    res.setHeader('Content-Type', 'text/html');

    const createPath = (page) => path.resolve(__dirname, 'C:\\Dev\\Logistics\\log_car', `${page}.html`);

    let basePath = '';

    //переход по ссылкам(страничкам)
    switch(req.url) { 
        case '/newtruck':
            basePath = createPath('new_truck');
            break;
        // case '/rent': // если изменился адрес и надо перенаправить
        //     res.statusCode = 301;
        //     res.setHeader('Location', '/start');
            res.end();
            break;
            case '/':
                basePath = createPath('start');
                break; 
            default:
                basePath = createPath('error');
                res.statusCode = 404;
                break;       
    }

        fs.readFile(basePath, (err, data) => {
            if (err){
                console.log(err);
                res.end();
            }
            else {
                res.write(data);
                res.end();
            }
        }
        )    
});





server.listen(PORT, 'localhost', (error) => {
    error ? console.log(error) : console.log(`listening port ${PORT}`);
});


