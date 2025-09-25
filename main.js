const http = require("http");
const fs = require('fs');
const path = require('path');
const url = require('url');
const querystring = require('querystring');
const mysql = require('mysql2/promise'); // Import mysql2 library

const PORT = 3000;


const config = {
    host: 'localhost', 
    user: 'root', 
    password: '123', 
    database: 'trust' 
};

// Функция для подключения к базе данных
async function connectToDatabase() {
    try {
        const connection = await mysql.createConnection(config);
        console.log('Подключение к базе данных выполнено успешно!');
        return connection;
    } catch (error) {
        console.error('Ошибка подключения к базе данных:', error);
        process.exit(1); // Закрываем программу в случае ошибки
    }
}

const server = http.createServer(async (req, res) => {
    console.log('Server request');

    if (req.method === 'POST' && req.url === '/handler-form') {
        let body = '';

        req.on('data', (chunk) => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            const parsedBody = JSON.parse(body);
            console.log(parsedBody); // Вывод принятых данных в консоль

            // Разделяем данные на две группы: компания и автомобиль
            const companyValues = [
                parsedBody.contact_name || '',
                parsedBody.contact_phone || '',
                parsedBody.email || '',
                parsedBody.comment_name || ''
            ];
            
            const truckValues = [
                parseInt(parsedBody.bearing_capacity) || 0,   // Конвертировать в целое число
                parsedBody.rear_load ? 1 : 0,               // Булевый флаг (преобразовать в 0 или 1)
                parsedBody.side_load ? 1 : 0,
                parsedBody.top_load ? 1 : 0,
                parseInt(parsedBody.length_truck) || 0,      // Целое число
                parseFloat(parsedBody.width_truck) || 0,     // Десятичное число
                parseFloat(parsedBody.height_truck) || 0,    // Десятичное число
                parsedBody.location || '',                   // Строка
                parseInt(parsedBody.price) || 0,             // Целое число
                parsedBody.comment_truck || '',              // Строка 
                parsedBody.route1 ? 1 : 0,                  // Булевый флаг
                parsedBody.route2 ? 1 : 0,
                parsedBody.route3 ? 1 : 0,
                parsedBody.expensive_price ? 1 : 0,         // Булевый флаг
                parsedBody.average_price ? 1 : 0,
                parsedBody.cheap_price ? 1 : 0,
                parsedBody.type_truck || ''               // Строка
            ];

            // Подключаемся к базе данных и выполняем запросы
            const connection = await connectToDatabase();

            // Запросы на вставку данных
            const companyInsertQuery = `
                INSERT INTO company (
                    name_company, 
                    phone_company, 
                    email_company,
                    comment_company 	
                ) VALUES (?,?,?,?)`;
                console.log("companyValues" + companyValues);

            const truckInsertQuery = `
                INSERT INTO truck (
                    load_capacity, 
                    rear_load,
                    side_load,
                    top_load,
                    length_truck,
                    width_truck,
                    height_truck,
                    location_truck,
                    price,
                    comment_truck,
                    route1,
                    route2,
                    route3,
                    expensive_price,
                    average_price,
                    cheap_price,
                    type_truck
                    
                ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
                console.log("truckValues" + truckValues);
            try {
                // Вставляем данные в обе таблицы
                await connection.execute(companyInsertQuery, companyValues);
                await connection.execute(truckInsertQuery, truckValues);
                
                console.log('Данные успешно сохранены в обеих таблицах.');
                console.log(companyInsertQuery);
                res.writeHead(200, { 'Content-Type': 'text/plain' });
                res.end('Данные были успешно отправлены и сохранены!');
            } catch (error) {
                console.error('Ошибка сохранения данных:', error);
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Ошибка сохранения данных.');
            }
        });
    }else if (req.method === 'GET' && req.url.startsWith('/company')) {
            const params = querystring.parse(url.parse(req.url).query);
            const companyId = Number(params.id);
        
    if (!isNaN(companyId)) {
        const connection = await connectToDatabase();
        const sql = 'SELECT * FROM company WHERE id_company=?';
        const [rows] = await connection.execute(sql, [companyId]);
        
        if (rows.length > 0) {
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify(rows[0]));
            } else {
                    res.writeHead(404, {'Content-Type': 'text/plain'});
                    res.end('Компания не найдена');
                }
            } else {
                res.writeHead(400, {'Content-Type': 'text/plain'});
                res.end('Некорректный ID компании');
            }        
    }else {
        res.setHeader('Content-Type', 'text/html');

        const createPath = (page) =>
            path.resolve(__dirname, 'C:\\Dev\\Logistics\\log_car', `${page}.html`);

        let basePath = '';

        switch (req.url) {
            case '/':
                basePath = createPath('start');
                break;
            case '/newtruck':
                basePath = createPath('new_truck');
                break;
            case '/get-data':
                if (req.method === 'GET' && req.url === '/get-data') {
                    const connection = await connectToDatabase();
                    const sql = 'SELECT * FROM company';
                    const [rows] = await connection.execute(sql);
                    res.writeHead(200, {'Content-Type': 'application/json'});
                    res.end(JSON.stringify(rows));
                    console.log(rows)
                } else {
                    basePath = createPath('start');
                }
                break;
                default:
                    basePath = createPath('error');
                    res.statusCode = 404;
                    break;
        }

        fs.readFile(basePath, (err, data) => {
            if (err) {
                res.end();
            } else {
                res.write(data);
                res.end();
            }
        });
    }
});

server.listen(PORT, 'localhost', (error) => {
    error ? console.log(error) : console.log(`listening port ${PORT}`);
});
