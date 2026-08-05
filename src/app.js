const path = require('path');
const express = require('express');
const session = require('express-session');
const MySQLStoreFactory = require('express-mysql-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const { attachGlobalData } = require('./middleware/globalData');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const homeRoutes = require('./routes/homeRoutes');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const accountRoutes = require('./routes/accountRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.disable('x-powered-by');

app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '1mb' }));
app.use(methodOverride('_method'));

const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'techvista_db',
  createDatabaseTable: true,
  schema: { tableName: 'user_sessions' }
});

app.use(session({
  name: 'techvista.sid',
  secret: process.env.SESSION_SECRET || 'techvista-development-secret-change-me',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 8,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
}));
app.use(flash());
app.use(attachGlobalData);

app.use('/', homeRoutes);
app.use('/auth', authRoutes);
app.use('/san-pham', productRoutes);
app.use('/gio-hang', cartRoutes);
app.use('/don-hang', orderRoutes);
app.use('/tai-khoan', accountRoutes);
app.use('/yeu-thich', wishlistRoutes);
app.use('/danh-gia', reviewRoutes);
app.use('/admin', adminRoutes);
app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);
module.exports = app;
