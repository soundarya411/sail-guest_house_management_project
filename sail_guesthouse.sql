-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Mar 01, 2026 at 08:51 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `sail_guesthouse`
--

-- --------------------------------------------------------

--
-- Table structure for table `bookings`
--

CREATE TABLE `bookings` (
  `id` int(11) NOT NULL,
  `userId` int(11) NOT NULL,
  `roomId` int(11) NOT NULL,
  `checkIn` date NOT NULL,
  `checkOut` date NOT NULL,
  `guests` int(11) DEFAULT 1,
  `status` enum('pending','confirmed','cancelled') DEFAULT 'confirmed',
  `totalAmount` decimal(10,2) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `bookingType` varchar(20) DEFAULT NULL,
  `mealTotal` decimal(10,2) DEFAULT 0.00,
  `paymentMethod` varchar(20) DEFAULT NULL,
  `guestHouse` varchar(100) DEFAULT NULL,
  `roomNumber` varchar(20) DEFAULT NULL,
  `roomType` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `meals`
--

CREATE TABLE `meals` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `category` enum('breakfast','lunch','dinner','snacks') NOT NULL,
  `available` tinyint(1) DEFAULT 1,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `meals`
--

INSERT INTO `meals` (`id`, `name`, `description`, `price`, `category`, `available`, `createdAt`) VALUES
(1, 'South Indian Breakfast', 'Idli, Vada, Sambar, Chutney', 150.00, 'breakfast', 1, '2025-08-20 04:55:23'),
(2, 'Continental Breakfast', 'Bread, Butter, Jam, Fruits', 200.00, 'breakfast', 1, '2025-08-20 04:55:23'),
(3, 'North Indian Breakfast', 'Paratha, Curd, Pickle', 180.00, 'breakfast', 1, '2025-08-20 04:55:23'),
(4, 'Vegetarian Thali', 'Complete Indian vegetarian meal', 250.00, 'lunch', 1, '2025-08-20 04:55:23'),
(5, 'Non-Veg Curry', 'Chicken/Mutton curry with rice/roti', 300.00, 'lunch', 1, '2025-08-20 04:55:23'),
(6, 'Fish Curry', 'Fresh fish curry with rice', 280.00, 'lunch', 1, '2025-08-20 04:55:23'),
(7, 'Biryani Special', 'Chicken/Mutton biryani', 350.00, 'lunch', 1, '2025-08-20 04:55:23'),
(8, 'Dinner Special', 'Chef special dinner combo', 280.00, 'dinner', 1, '2025-08-20 04:55:23'),
(9, 'North Indian Dinner', 'Roti, Dal, Sabji, Rice', 260.00, 'dinner', 1, '2025-08-20 04:55:23'),
(10, 'Chinese Combo', 'Fried rice with manchurian', 220.00, 'dinner', 1, '2025-08-20 04:55:23'),
(11, 'Evening Snacks', 'Tea/Coffee with snacks', 100.00, 'snacks', 1, '2025-08-20 04:55:23'),
(12, 'Sandwich & Tea', 'Veg sandwich with tea', 120.00, 'snacks', 1, '2025-08-20 04:55:23'),
(13, 'Samosa Chat', 'Samosa with chutney', 80.00, 'snacks', 1, '2025-08-20 04:55:23');

-- --------------------------------------------------------

--
-- Table structure for table `rooms`
--

CREATE TABLE `rooms` (
  `id` int(11) NOT NULL,
  `number` varchar(20) NOT NULL,
  `type` enum('Standard','Deluxe','Suite') NOT NULL,
  `guestHouse` enum('Mohan Nagar','Steel House') NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `available` tinyint(1) DEFAULT 1,
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `rooms`
--

INSERT INTO `rooms` (`id`, `number`, `type`, `guestHouse`, `price`, `available`, `createdAt`, `updatedAt`) VALUES
(1, '101', 'Standard', 'Mohan Nagar', 1500.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(2, '102', 'Deluxe', 'Mohan Nagar', 2000.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(3, '103', 'Suite', 'Mohan Nagar', 3000.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(4, '201', 'Standard', 'Steel House', 1500.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(5, '202', 'Deluxe', 'Steel House', 2000.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(6, '203', 'Suite', 'Steel House', 3000.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(7, '104', 'Standard', 'Mohan Nagar', 1500.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(8, '105', 'Deluxe', 'Mohan Nagar', 2000.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(9, '204', 'Standard', 'Steel House', 1500.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22'),
(10, '205', 'Suite', 'Steel House', 3000.00, 1, '2025-08-20 04:55:22', '2025-08-20 04:55:22');
(11,)

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `employeeId` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) NOT NULL,
  `role` enum('employee','admin') DEFAULT 'employee',
  `createdAt` timestamp NOT NULL DEFAULT current_timestamp(),
  `updatedAt` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `department` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `dateOfJoining` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `employeeId`, `password`, `name`, `role`, `createdAt`, `updatedAt`, `department`, `phone`, `email`, `address`, `dateOfJoining`) VALUES
(1, 'ADMIN001', '$2b$12$XinVpuZQJmKCOQO3BbW8ZOiszb8Qig3GOYUzWKMoU0c2nM6K6EOeW', 'System Administrator', 'admin', '2025-08-20 04:55:22', '2025-08-20 05:17:15', 'Administration', '9876543210', 'admin@sail.gov.in', 'SAIL Headquarters, New Delhi', '2020-01-15'),
(2, 'B001402', 'B001402', 'PRABIR KUMAR SARKAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00',S SECRETARIAT', '9407981064', 'PKSARKAR@SAIL.IN', '34/1', '0000-00-00'),
(3, 'B002074', 'B002074', 'DORAISWAMY ANAND', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MECHANICAL MAINT. SMS', '9486824731', 'anand.d@sail.in', '', '0000-00-00'),
(4, 'B002075', 'B002075', 'ULAGANATHAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRDC', '9489913668', 'rulagnathan@sail.in', 'C-25/13', '0000-00-00'),
(5, 'B002125', 'B002125', 'SHIFA S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '9486824725', 'sshifa@sail.in', '', '0000-00-00'),
(6, 'B003669', 'B003669', 'VELUMANI P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9442134975', 'velumani@sail.in', 'C-37/17', '0000-00-00'),
(7, 'password', 'employeeId-','name', '', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'department', 'phone', 'email', 'address', '0000-00-00'),
(8, 'B003792', 'B003792', 'CHANDIKA SYAM GANGADHAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9407981420', '', 'C-37/21', '0000-00-00'),
(9, 'B003869', 'B003869', 'SATISH R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9443069091', 'rsatish@sail.in', 'C-37/29', '0000-00-00'),
(10, 'B003899', 'B003899', 'DHIRAVIYAM R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442125898', 'dhira@sail.in', '', '0000-00-00'),
(11, 'B030487', 'B030487', 'SRINIVASAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '7587047858', 'SREENIVASAN541@GMAIL.COM', 'C-32/07', '0000-00-00'),
(12, 'B032600', 'B032600', 'CHANDRA SHEKHAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'STORES', '9827927669', '', 'C-10/20', '0000-00-00'),
(13, 'B034919', 'B034919', 'MEENAKSHI SUNDRAM', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '', '', 'C-17/01', '0000-00-00'),
(14, 'B035274', 'B035274', 'ANGEL SUMITH N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PERSONNEL', '7598975680', 'sumith@sail.in', 'C-37/18', '0000-00-00'),
(15, 'B035275', 'B035275', 'NISHA MAHESWARAN', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, BANGALORE', '9489803729', 'nisha@sail.in', '', '0000-00-00'),
(16, 'B035602', 'B035602', 'ANVESH C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, CHENNAI', '9489538265', 'c.anvesh@sail.in', '', '0000-00-00'),
(17, 'B035800', 'B035800', 'AVULAPALLI ASHOK', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '', '', 'C-15/07', '0000-00-00'),
(18, 'B036026', 'B036026', 'ARUN V NATH', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '', '', 'C-03/18', '0000-00-00'),
(19, 'B036071', 'B036071', 'JAGATHEESAN N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MECHANICAL MAINT. SMS', '9479263413', '', 'C-03/04', '0000-00-00'),
(20, 'B036237', 'B036237', 'RAUSHAN KUMAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRDC', '7000418702', '', '', '0000-00-00'),
(21, 'B036488', 'B036488', 'JENESH', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '7869227534', 'jenesha@sail.in', 'C-31/06', '0000-00-00'),
(22, 'B036726', 'B036726', 'HARI KRISHNAN K V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9500059199', 'HARIKRISHK02810@GMAIL.COM', 'C-37/19', '0000-00-00'),
(23, 'B036729', 'B036729', 'RAMA KRISHNA SV', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MECHANICAL MAINT. SMS', '9385239398', 'ramakrishana.sv@sail.in', 'C-30/15', '0000-00-00'),
(24, 'C003320', 'C003320', 'PATRI PRATHIMA', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PURCHASE', '9487104645', '', 'C 25/16', '0000-00-00'),
(25, 'C003454', 'C003454', 'RAJESH KRISHNA G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'VIGILANCE', '8986871857', 'rajesh.krishnag@sail.in', '', '0000-00-00'),
(26, 'C003910', 'C003910', 'SRINIVAS NAIK V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9442636764', 'vsn@sail.in', 'C-30/08', '0000-00-00'),
(27, 'C027528', 'C027528', 'VIJAYA KUMAR G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED MECHANICAL MAINTENANCE', '9940781426', '', 'C-27/17', '0000-00-00'),
(28, 'C028487', 'C028487', 'KAMAL PRIYA M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WS, CM AND PC', '9445611278', 'kpriyam@sail.in', 'C-35/06', '0000-00-00'),
(29, 'C028521', 'C028521', 'ELANCHEZHIAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '8903062443', 'ELANCHEE@GMAIL.COM', 'C-37/20', '0000-00-00'),
(30, 'C031070', 'C031070', 'MOHANRAJ N P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9486534513', '', 'C-35/14', '0000-00-00'),
(31, 'C031133', 'C031133', 'SHARAD PIYUSH', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO CALCUTTA', '7709308448', 'SHARAD.PIYUSH@SAIL.IN', 'D-125', '0000-00-00'),
(32, 'D000743', 'D000743', 'UTTAM KUMAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'INTERNAL AUDIT', '9434791474', '', 'C-25/22', '0000-00-00'),
(33, 'D000970', 'D000970', 'MAHENDIRAN A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PPC', '9442101221', 'mahen@sail.in', '', '0000-00-00'),
(34, 'D001019', 'D001019', 'KALIDOSS V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PURCHASE', '9442589698', 'vkd@sail.in', 'C-37/05', '0000-00-00'),
(35, 'D001022', 'D001022', 'THANIYARASU M N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9480828922', 'THANIVANI@GAMIL.COM', 'C-36/4', '0000-00-00'),
(36, 'D001093', 'D001093', 'SHAMA R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'FINANCE AND ACCOUNTS', '9442292796', 'shama@sail.in', '', '0000-00-00'),
(37, 'D001546', 'D001546', 'KUMARASAMY K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9442146557', 'kumarsamy@sail.in', 'C-35/10', '0000-00-00'),
(38, 'D001698', 'D001698', 'FELIX ADAIKALARAJ B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PPC', '9443195877', 'felix@sail.in', '', '0000-00-00'),
(39, 'D001801', 'D001801', 'NITHYAPRIYA S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PPC', '9487642279', 'nithya@sail.in', 'C-35/19', '0000-00-00'),
(40, 'D001876', 'D001876', 'BALAMURUGAN A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9442569395', 'bala@sail.in', '', '0000-00-00'),
(41, 'D002000', 'D002000', 'ARCHANA DEVI R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, BANGALORE', '9442253836', 'archana.r@sail.in', '', '0000-00-00'),
(42, 'D113350', 'D113350', 'BASKARAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MARKETING', '', '', 'C-10/25', '0000-00-00'),
(43, 'E001044', 'E001044', 'SAI KRISHNA SISTLA', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED MECHANICAL MAINTENANCE', '8895501289', '', 'C-37/32', '0000-00-00'),
(44, 'E001082', 'E001082', 'NARAYAN PRASAD SAHOO', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '8895501119', 'NARAYAN.SAHOO@SAIL.IN', 'C-19/12', '0000-00-00'),
(45, 'E001187', 'E001187', 'SENTHIL KUMAR S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9489935831', 'ssk@sail.in', '', '0000-00-00'),
(46, 'E001562', 'E001562', 'PULLAIANNAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9442162618', 'pullaiannan@sail.in', '', '0000-00-00'),
(47, 'E002128', 'E002128', 'VIVEKANANDHAN G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9442141727', 'gvivek@sail.in', '', '0000-00-00'),
(48, 'E002302', 'E002302', 'JAGADISH A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'STORES', '2382437', 'aj@sail.in', 'C-37/02', '0000-00-00'),
(49, 'E002327', 'E002327', 'SOMAGIRI SESHAIYALU SV', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9442543375', 'giri07@sail.in', 'C-30/15', '0000-00-00'),
(50, 'E012203', 'E012203', 'SOMIL NAIDU', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '7667952444', '', 'C-31/31', '0000-00-00'),
(51, 'E020851', 'E020851', 'NATARAJAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9442630027', 'rnatarajan@sail.in', '', '0000-00-00'),
(52, 'E020910', 'E020910', 'NARAYANA RAJA N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PPC', '9442114375', 'nraja@sail.in', 'C-30/01', '0000-00-00'),
(53, 'E021187', 'E021187', 'SATHEESH R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9445611358', 'satheesh@sail.in', 'C-35/11', '0000-00-00'),
(54, 'E021201', 'E021201', 'SHALINI KV', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PURCHASE', '9489543879', 'kvshalini@sail.in', 'C-29/10', '0000-00-00'),
(55, 'E021676', 'E021676', 'JAYANTA KUMAR DAS', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9437765058', 'DAS.JAYANTA78@GMAIL.COM', 'C-27/41', '0000-00-00'),
(56, 'E022601', 'E022601', 'MANOJ KUMAR E', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '8895504216', 'EDADALAMANOJ.KUMAR@SAIL.IN', 'C-37/03', '0000-00-00'),
(57, 'E022874', 'E022874', 'DINESHKUMAR L', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '', '', 'C-29/04', '0000-00-00'),
(58, 'E022928', 'E022928', 'BENOY KS', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MECHANICAL MAINT. SMS', '8895504323', 'BENOY.KS@SAIL.IN', 'C-30/12', '0000-00-00'),
(59, 'E024220', 'E024220', 'SIVARAJ K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED MECHANICAL MAINTENANCE', '9965176269', 'sivalingam2403@gmail.com', 'C-10/43', '0000-00-00'),
(60, 'F001066', 'F001066', 'CHANDRASEKARAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '9442156557', 'mcsekar@sail.in', '', '0000-00-00'),
(61, 'F001238', 'F001238', 'DHEENADHAYALAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00','S SECRETARIAT', '7001894440', '', 'C-37/31', '0000-00-00'),
(62, 'F001303', 'F001303', 'MANI T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '8281936443', 'manitholan@gmail.com', 'C-35/22', '0000-00-00'),
(63, 'F001386', 'F001386', 'ANITSON VIVEK SILV K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRDC', '9434776751', 'k.silv@sail.in', 'C-35/12', '0000-00-00'),
(64, 'F001723', 'F001723', 'RAJALEKSHMI R R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRDC', '9730734371', '', 'C-35/03', '0000-00-00'),
(65, 'F184271', 'F184271', 'MADHAN KUMAR K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '', '', 'C-02/2A1', '0000-00-00'),
(66, 'F184297', 'F184297', 'NAGALINGAM S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '', '', 'C-04/14', '0000-00-00'),
(67, 'F184453', 'F184453', 'SUDANTHIRA KUMAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '7001823889', 'SUDANTHIRA-KUMAR@GMAIL.COM', 'C-09/14', '0000-00-00'),
(68, 'F184847', 'F184847', 'KARTHIKEYAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '9488391815', '', 'C-28/12', '0000-00-00'),
(69, 'F187252', 'F187252', 'SONU SINGH', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRDC', '8759148962', '', '', '0000-00-00'),
(70, 'H000696', 'H000696', 'NAGARAJAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWN ADMINISTRATION', '9493896007', 'nagarajan.k@sail.in', 'C-37/26', '0000-00-00'),
(71, 'H107998', 'H107998', 'MORISE GEORGE', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9791968831', '', '', '0000-00-00'),
(72, 'I000224', 'I000224', 'MANAS RATH', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PERSONNEL', '8986880220', 'MANAS1386@SAIL.IN', 'C-34/06', '0000-00-00'),
(73, 'I000236', 'I000236', 'KISHOR JETHABHAI CHAUHAN', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'FINANCE AND ACCOUNTS', '8986880158', '', 'C-34/4', '0000-00-00'),
(74, 'I000277', 'I000277', 'PUNEET KUMAR MAINI', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'VIGILANCE', '8986880235', 'pkmaini@sail.in', 'C-34/14', '0000-00-00'),
(75, 'I000290', 'I000290', 'JAFFARULLAH R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9489124732', 'jaffarullah@sail.in', 'C-25/14', '0000-00-00'),
(76, 'I000367', 'I000367', 'SARAVANAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '8986880260', 'SARVAN@SAIL.IN', 'C-25/12', '0000-00-00'),
(77, 'I000738', 'I000738', 'DEEPA M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '8986880171', 'DEEPA@SAIL.IN', '', '0000-00-00'),
(78, 'J000291', 'J000291', 'UMA MAHESWARI B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, CHENNAI', '9442580797', 'b.uma@sail.in', '', '0000-00-00'),
(79, 'J000315', 'J000315', 'RUPESH KUMAR JAISWAL', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ADMINISTRATION', '8986875545', 'RUPESH.JAISWAL@SAIL.IN', 'C-27/29', '0000-00-00'),
(80, 'L000099', 'L000099', 'MANOJ KUMAR NAYAK', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WORKS ADMINISTRATION', '9488462607', '', 'C-26/04', '0000-00-00'),
(81, 'L000106', 'L000106', 'DANIEL DB', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9443142746', 'dbdani@sail.in', 'C-34/05', '0000-00-00'),
(82, 'L000108', 'L000108', 'MANOJ M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PURCHASE', '2388002', 'm.manoj@sail.in', '', '0000-00-00'),
(83, 'L000110', 'L000110', 'NAGAMALLESWARA RAO S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, CHENNAI', '9445059105', '', '', '0000-00-00'),
(84, 'L000111', 'L000111', 'RAVI CHANDER DV', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WORKS ADMINISTRATION', '9443222294', '', '', '0000-00-00'),
(85, 'L000112', 'L000112', 'SENTHIL MURUGAN G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED MECHANICAL MAINTENANCE', '9443152753', 'gsm@sail.in', 'C-34/12', '0000-00-00'),
(86, 'L000119', 'L000119', 'SANJAY KUMAR NAIR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, CHENNAI', '9443232063', 'sknair@sail.in', 'C-38/4', '0000-00-00'),
(87, 'L000124', 'L000124', 'SONTAKKE RS', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, AHMEDABAD', '9429197754', '', '', '0000-00-00'),
(88, 'L000132', 'L000132', 'PRABHAKARAN SUNDARRAJAN', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9443152248', 's.prabhakaran@sail.in', '', '0000-00-00'),
(89, 'L000133', 'L000133', 'VENKATACHALAPATHY R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MARKETING', '9443162218', 'rvcpathy@sail.in', 'C-36/03', '0000-00-00'),
(90, 'L000134', 'L000134', 'GIRISH K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9443132186', 'girish@sail.in', '', '0000-00-00'),
(91, 'L000147', 'L000147', 'SURYANARAYANAN D', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CONVERSION CONTRACT', '', '', 'SRCL', '0000-00-00'),
(92, 'L000151', 'L000151', 'THANGARAJU KS', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9442102669', 'kstraju@sail.in', '', '0000-00-00'),
(93, 'L000153', 'L000153', 'KANNAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9442102608', 'kannans@sail.in', 'C-34/08', '0000-00-00'),
(94, 'L000164', 'L000164', 'SARAVANAN D', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'UNIT OFFICE SSP, CHENNAI', '9442232162', 'dsaran@sail.in', '', '0000-00-00'),
(95, 'L000165', 'L000165', 'KANNAN A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9442152338', 'akannan@sail.in', '', '0000-00-00'),
(96, 'L000171', 'L000171', 'VARADARAJAN N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'FINANCE AND ACCOUNTS', '9442102418', 'nrajan@sail.in', 'C-25/22', '0000-00-00'),
(97, 'L000172', 'L000172', 'SRINIVASAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'INTERNAL AUDIT', '9442102516', 'ksvasan@sail.in', 'C-25/08', '0000-00-00'),
(98, 'L000173', 'L000173', 'SIVAKUMAR JV', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'FINANCE AND ACCOUNTS', '9442252427', 'sivajv28@sail.in', '', '0000-00-00'),
(99, 'L000174', 'L000174', 'BALAMURUGAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WATER SUPPLY & SEWERAGE-PLANT', '9442102328', 'sbala@sail.in', '', '0000-00-00'),
(100, 'L000176', 'L000176', 'RAJESH K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9442102515', 'kalap.rajesh@sail.in', 'C-25/24', '0000-00-00'),
(101, 'L000177', 'L000177', 'MURUGA BHOOPATHY K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9442132637', 'boopa@sail.in', '', '0000-00-00'),
(102, 'L000180', 'L000180', 'PRAKASAM K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9442102545', 'prakasam@sail.in', 'C-31/20', '0000-00-00'),
(103, 'L000181', 'L000181', 'SIVAKUMAR L', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9442122325', 'lsk@sail.in', 'C-25/19', '0000-00-00'),
(104, 'L000189', 'L000189', 'RAJAN MCAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9442282926', 'mcarajan@sail.in', 'C-35/02', '0000-00-00'),
(105, 'L000190', 'L000190', 'VENKATESH R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9442132312', 'rvenkat@sail.in', '', '0000-00-00'),
(106, 'L000198', 'L000198', 'KRISHNA KUMAR IS', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442132303', 'krishnais@sail.in', 'C-34/10', '0000-00-00'),
(107, 'L000199', 'L000199', 'DR VARADARAJU C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9442132354', 'cv@sail.in', 'C-27/44', '0000-00-00'),
(108, 'L000201', 'L000201', 'BALASUBRAMANIAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '9442212552', 'balasubr@sail.in', '', '0000-00-00'),
(109, 'L000203', 'L000203', 'SUNIL KUMAR MURATHIA', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, DELHI', '', '', '', '0000-00-00'),
(110, 'L000204', 'L000204', 'MANISH W GHONMODE', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO MUMBAI', '', '', '', '0000-00-00'),
(111, 'L000211', 'L000211', 'SENTHAMIL SELVAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SAFETY ENGINEERING', '9442182253', 'sstamil@sail.in', '', '0000-00-00'),
(112, 'L000227', 'L000227', 'KUMARESAN C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9442132031', 'kumaresan@sail.in', 'C-25/06', '0000-00-00'),
(113, 'L000266', 'L000266', 'KUMAR M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PPC', '9442222508', 'mkumar@sail.in', 'C-29/13', '0000-00-00'),
(114, 'L000271', 'L000271', 'VIRENDER VEER', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, DELHI', '', '', '', '0000-00-00'),
(115, 'L000273', 'L000273', 'AMIRTHAVALLI P DR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '9443265370', 'drpa@sail.in', '', '0000-00-00'),
(116, 'L000307', 'L000307', 'BANTU AMARESHWAR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9442232934', 'amaresh@sail.in', 'C-35/05', '0000-00-00'),
(117, 'L000308', 'L000308', 'SAVALAM KESAVARAO', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442132337', 'skrao@sail.in', 'C-27/54', '0000-00-00'),
(118, 'L000313', 'L000313', 'KARTHIK S IYER', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'FINANCE AND ACCOUNTS', '9442232392', 'karthik@sail.in', '', '0000-00-00'),
(119, 'L000320', 'L000320', 'JYOTHI SASIKUMAR DR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '9442122947', 'jyothi@sail.in', '', '0000-00-00'),
(120, 'L000330', 'L000330', 'RAGHU KARYAMPUDI', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO CALCUTTA', '9442152427', 'raghu@sail.in', '', '0000-00-00'),
(121, 'L000336', 'L000336', 'DARIVEMULA JAYA RAJU', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9487801456', 'joy@sail.in', 'C-36/06', '0000-00-00'),
(122, 'L000339', 'L000339', 'PAUL RASAIYA', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9487805456', 'paul@sail.in', '', '0000-00-00'),
(123, 'L000340', 'L000340', 'SATYANARAYANAN', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '9487806456', 'satya@sail.in', 'C-35/17', '0000-00-00'),
(124, 'L000343', 'L000343', 'TAMMINENI VAMSI KRISHNA', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WATER SUPPLY & SEWERAGE-PLANT', '9487815456', 'tvamsi@sail.in', 'C-30/09', '0000-00-00'),
(125, 'L000818', 'L000818', 'VIJAYA G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '9791844556', '', 'C-32/11', '0000-00-00'),
(126, 'L000844', 'L000844', 'PALANISAMY V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9443824086', '', '', '0000-00-00'),
(127, 'L000846', 'L000846', 'CHANDRA SENTHILMANI', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TQM', '', '', '', '0000-00-00'),
(128, 'L000874', 'L000874', 'NAGARAJAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9894060043', '', '', '0000-00-00'),
(129, 'L000898', 'L000898', 'SUBRAMANI K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '9865009907', '', '', '0000-00-00'),
(130, 'L000901', 'L000901', 'SIVASUBRAMANIAN C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9442221284', 'ssc@sail.in', '', '0000-00-00'),
(131, 'L000902', 'L000902', 'KRISHNAN A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9443931526', '', 'C-30/16', '0000-00-00'),
(132, 'L000903', 'L000903', 'KANDASAMY K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9786914729', '', 'C-28/20', '0000-00-00'),
(133, 'L000905', 'L000905', 'ARUL N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9894770900', '', 'C-32/01', '0000-00-00'),
(134, 'L000906', 'L000906', 'ELUMALAI C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9994618369', '', '', '0000-00-00'),
(135, 'L000912', 'L000912', 'MURUGESAN G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 1', '9566635704', '', '', '0000-00-00'),
(136, 'L000913', 'L000913', 'NARASIMHAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9944449171', '', '', '0000-00-00'),
(137, 'L000915', 'L000915', 'RAJA E', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9443212125', '', 'C-07/34', '0000-00-00'),
(138, 'L000918', 'L000918', 'RAVI S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9443792686', '', 'C-09/03', '0000-00-00'),
(139, 'L000919', 'L000919', 'RAVICHANDRAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 1', '9443441233', '', '', '0000-00-00'),
(140, 'L000920', 'L000920', 'SATHYAMOORTHI A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9944456229', '', 'C-04/15', '0000-00-00'),
(141, 'L000921', 'L000921', 'SEKAR R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TENSION LEVELER', '9443937331', '', 'C-15/06', '0000-00-00'),
(142, 'L000923', 'L000923', 'SELVARAJ A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 2', '9790013546', '', '', '0000-00-00'),
(143, 'L000924', 'L000924', 'SELVARAJ S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9865859281', '', 'C-32/09', '0000-00-00'),
(144, 'L000925', 'L000925', 'SIVAKUMAR A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9994905262', '', '', '0000-00-00'),
(145, 'L000926', 'L000926', 'THIRUMAL C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9944427603', '', '', '0000-00-00'),
(146, 'L000929', 'L000929', 'VELU A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SKIN PASS MILL', '9443365976', '', 'C-09/51', '0000-00-00'),
(147, 'L000931', 'L000931', 'NATARAJAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442636285', 'natarajank@sail.in', 'C-09/46', '0000-00-00'),
(148, 'L000932', 'L000932', 'NESAMANI C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9944264282', '', '', '0000-00-00'),
(149, 'L000938', 'L000938', 'GANESAMOORTHY T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9442636287', 'gmoorthy@sail.in', '', '0000-00-00'),
(150, 'L000939', 'L000939', 'SELWYN NATHANIEL PR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442636762', 'selwyn@sail.in', '', '0000-00-00'),
(151, 'L000940', 'L000940', 'ADIKESAVAN T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '7598338865', '', '', '0000-00-00'),
(152, 'L000941', 'L000941', 'ELANGOVAN V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9443073636', '', 'C-27/24', '0000-00-00'),
(153, 'L000942', 'L000942', 'GUNASEKARAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9443093838', '', '', '0000-00-00'),
(154, 'L000943', 'L000943', 'MAHALINGAM A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9994444149', '', '', '0000-00-00'),
(155, 'L000944', 'L000944', 'MOORTHI R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9894773638', '', '', '0000-00-00'),
(156, 'L000945', 'L000945', 'MURUGAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9894837661', '', 'C-30/02', '0000-00-00'),
(157, 'L000946', 'L000946', 'MUTHUSAMY K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9488393825', '', '', '0000-00-00'),
(158, 'L000947', 'L000947', 'SAKTHIVEL A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9894084242', '', '', '0000-00-00'),
(159, 'L000948', 'L000948', 'SELVAM PP', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9944279196', '', '', '0000-00-00'),
(160, 'L000949', 'L000949', 'SUGANANDAN C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9790011610', '', '', '0000-00-00'),
(161, 'L000950', 'L000950', 'VENKATACHALAPATHY M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9994445616', '', 'C-30/28', '0000-00-00'),
(162, 'L000951', 'L000951', 'ATHIMUTHU V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 1', '9600734637', '', 'C-02/19', '0000-00-00'),
(163, 'L000952', 'L000952', 'BALU V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442221209', 'vbalu952@sail.in', 'C-30/07', '0000-00-00'),
(164, 'L000953', 'L000953', 'KANAGA RAJU R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442221262', 'rkanaga@sail.in', 'C-37/25', '0000-00-00'),
(165, 'L000954', 'L000954', 'KANCHI THALAIVAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9385239098', 'kanchi@sail.in', '', '0000-00-00'),
(166, 'L000956', 'L000956', 'MURUGESAN TR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9894767123', '', 'C-15/08', '0000-00-00'),
(167, 'L000957', 'L000957', 'PARI M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9442221268', 'pari@sail.in', 'C-04/21', '0000-00-00'),
(168, 'L000958', 'L000958', 'SHANMUGAM K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WATER SUPPLY & SEWERAGE-PLANT', '9442232239', 'kpshanss@sail.in', '', '0000-00-00'),
(169, 'L000959', 'L000959', 'MURUGESAN V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MARKETING', '9894626224', '', '', '0000-00-00'),
(170, 'L000961', 'L000961', 'ARUNACHALAM A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '8754629652', '', 'C-28/02', '0000-00-00'),
(171, 'L000963', 'L000963', 'BALAN G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9994386795', '', '', '0000-00-00'),
(172, 'L000965', 'L000965', 'BHUVANESWARAN B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9894017933', '', '', '0000-00-00'),
(173, 'L000966', 'L000966', 'CHANDRAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 2', '9486933114', '', 'C-27/21', '0000-00-00'),
(174, 'L000967', 'L000967', 'KANNAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9894722121', '', '', '0000-00-00'),
(175, 'L000968', 'L000968', 'KRISHNAMOORTHY B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9944426926', '', '', '0000-00-00'),
(176, 'L000969', 'L000969', 'KRISHNAMOORTHY J', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9944403277', '', '', '0000-00-00'),
(177, 'L000970', 'L000970', 'KUMAR K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SKIN PASS MILL', '9790229359', '', '', '0000-00-00'),
(178, 'L000971', 'L000971', 'MANI D', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CANTEEN', '9791904077', '', '', '0000-00-00'),
(179, 'L000972', 'L000972', 'MANI S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9894785586', '', 'C-32/31', '0000-00-00'),
(180, 'L000973', 'L000973', 'MURUGADAS P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9894048996', '', 'C-28/17', '0000-00-00'),
(181, 'L000974', 'L000974', 'MURUGAN T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9894058576', '', 'C-28/34', '0000-00-00'),
(182, 'L000975', 'L000975', 'NAGARAJAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9894025598', '', '', '0000-00-00'),
(183, 'L000976', 'L000976', 'NATARAJAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9443535989', '', 'C-30/18', '0000-00-00'),
(184, 'L000977', 'L000977', 'PALANIAPPAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9789183182', '', '', '0000-00-00'),
(185, 'L000978', 'L000978', 'PANNEERSELVAM T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9894856038', '', 'C-22/22', '0000-00-00'),
(186, 'L000979', 'L000979', 'PERUMAL K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9442864166', '', '', '0000-00-00'),
(187, 'L000980', 'L000980', 'PONNUSAMY R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9894645823', '', '', '0000-00-00'),
(188, 'L000981', 'L000981', 'PRASANNA MADHAVAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9442747415', '', 'C-31/07', '0000-00-00'),
(189, 'L000982', 'L000982', 'RAJA G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9442957066', '', 'C-27/32', '0000-00-00'),
(190, 'L000983', 'L000983', 'RAJAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9952887456', '', '', '0000-00-00'),
(191, 'L000984', 'L000984', 'RAJARAM R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9443201666', '', '', '0000-00-00'),
(192, 'L000986', 'L000986', 'RANGANATHAN J', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TENSION LEVELER', '9894702569', '', '', '0000-00-00'),
(193, 'L000987', 'L000987', 'RAVICHANDRAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9443711457', '', 'C-04/08', '0000-00-00'),
(194, 'L000988', 'L000988', 'RAVI KUMAR S R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9894096951', '', '', '0000-00-00'),
(195, 'L000989', 'L000989', 'SADHASIVAM E', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9790690695', '', '', '0000-00-00'),
(196, 'L000990', 'L000990', 'SARAVANABHAVAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9003597753', '', '', '0000-00-00'),
(197, 'L000991', 'L000991', 'SARAVANAKKUMARAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9597373427', '', 'C-30/20', '0000-00-00'),
(198, 'L000992', 'L000992', 'SEKAR PK', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9442686662', '', 'C-28/31', '0000-00-00'),
(199, 'L000993', 'L000993', 'SEGAR P P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 2', '9944970299', '', '', '0000-00-00'),
(200, 'L000994', 'L000994', 'SELVAM R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9894634963', '', '', '0000-00-00'),
(201, 'L000995', 'L000995', 'SENTHILKUMAR V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9865795839', '', '', '0000-00-00'),
(202, 'L000996', 'L000996', 'SHANMUGAM S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442102212', '', '', '0000-00-00'),
(203, 'L000998', 'L000998', 'SOMASUNDARAM P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9894783774', '', '', '0000-00-00'),
(204, 'L000999', 'L000999', 'SRINIVASAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '8056500999', '', 'C-30/29', '0000-00-00'),
(205, 'L001000', 'L001000', 'SUBRAMANI P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 2', '9865313114', '', 'C-28/13', '0000-00-00'),
(206, 'L001001', 'L001001', 'SUGUNAVEL V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '', '', 'C-29/02', '0000-00-00'),
(207, 'L001002', 'L001002', 'VEERAMANI P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED MECHANICAL MAINTENANCE', '9790006144', '', 'C-32/19', '0000-00-00'),
(208, 'L001003', 'L001003', 'VENKATACHALAM A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WORKS ADMINISTRATION', '9894739398', '', '', '0000-00-00'),
(209, 'L001005', 'L001005', 'GOVINDARAJ V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9944245117', '', '', '0000-00-00'),
(210, 'L001006', 'L001006', 'GOVINDARAJAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9443891522', '', 'C-30/24', '0000-00-00'),
(211, 'L001009', 'L001009', 'SENTHIL KUMAR V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '8903445566', '', '', '0000-00-00'),
(212, 'L001010', 'L001010', 'PADMANABAN B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9443886900', '', '', '0000-00-00'),
(213, 'L001011', 'L001011', 'SENGA GOUNDAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SAFETY ENGINEERING', '9944157733', '', '', '0000-00-00'),
(214, 'L001013', 'L001013', 'ARIVAZHAGAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9944195346', '', '', '0000-00-00'),
(215, 'L001014', 'L001014', 'JEEVANANDAM R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9944166277', '', 'C-32/25', '0000-00-00'),
(216, 'L001015', 'L001015', 'SAKTHIVELU K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9944833740', '', '', '0000-00-00'),
(217, 'L001017', 'L001017', 'VIJAYAKUMAR K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9894611745', '', '', '0000-00-00'),
(218, 'L001018', 'L001018', 'DURAISAMY S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '9489924718', 'durais@sail.in', 'C-15/15', '0000-00-00'),
(219, 'L001019', 'L001019', 'VENKATESAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9894611748', '', '', '0000-00-00'),
(220, 'L001020', 'L001020', 'PREMALATHA P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WORKS ADMINISTRATION', '9443806120', '', '', '0000-00-00'),
(221, 'L001021', 'L001021', 'SARAVANA PANDIAN V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'C & IT', '9442131223', 'vsp@sail.in', '', '0000-00-00'),
(222, 'L001023', 'L001023', 'MARIMUTHU R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9715030951', '', '', '0000-00-00'),
(223, 'L001024', 'L001024', 'SOUNDAMMAL A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TOWNSHIP-MAIN HOSPITAL', '9360420470', '', 'C-29/07', '0000-00-00'),
(224, 'L001025', 'L001025', 'SHAILESH KUMAR JAIN', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'BSO, DELHI', '987161302', '', '', '0000-00-00'),
(225, 'L001028', 'L001028', 'JAMUNA RANI S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PERSONNEL', '9443601501', '', '', '0000-00-00'),
(226, 'L001029', 'L001029', 'SELVARAJ G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9894899380', '', '', '0000-00-00'),
(227, 'L001030', 'L001030', 'ALAGUMANI A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9594378200', '', 'C-32/03', '0000-00-00'),
(228, 'L001031', 'L001031', 'ARUMUGARAJ R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9789354053', '', '', '0000-00-00'),
(229, 'L001032', 'L001032', 'BALAGANGATHARAN J', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9092691429', '', 'C-30/22', '0000-00-00'),
(230, 'L001033', 'L001033', 'BALAJI E', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9994477004', '', '', '0000-00-00'),
(231, 'L001034', 'L001034', 'BALUSAMY R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9894666488', '', '', '0000-00-00'),
(232, 'L001035', 'L001035', 'BASKER P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9443939634', '', '', '0000-00-00'),
(233, 'L001036', 'L001036', 'CHANDRAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9487382146', '', '', '0000-00-00'),
(234, 'L001037', 'L001037', 'DHANAPAL M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '8870265547', '', '', '0000-00-00'),
(235, 'L001038', 'L001038', 'DHANARAJU A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '8870846175', '', '', '0000-00-00'),
(236, 'L001039', 'L001039', 'KALYANASUNDARAM P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9994520475', '', '', '0000-00-00'),
(237, 'L001040', 'L001040', 'KATHIRESAN V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9994453658', '', 'C-27/46', '0000-00-00'),
(238, 'L001041', 'L001041', 'KESAVAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9894610528', '', '', '0000-00-00'),
(239, 'L001042', 'L001042', 'KUMARESAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9894756686', '', '', '0000-00-00'),
(240, 'L001043', 'L001043', 'MATHIALAGAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '', '', '', '0000-00-00'),
(241, 'L001044', 'L001044', 'MATHESWARAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9994686503', '', '', '0000-00-00'),
(242, 'L001045', 'L001045', 'MOORTHY A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9790008987', '', 'C-30/21', '0000-00-00'),
(243, 'L001046', 'L001046', 'MURUGESAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9790016406', '', '', '0000-00-00'),
(244, 'L001047', 'L001047', 'RAMARAJU V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'A & P LINE - 1', '9791901060', '', '', '0000-00-00'),
(245, 'L001048', 'L001048', 'RATHINAM R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9489567959', '', 'C-27/53', '0000-00-00'),
(246, 'L001050', 'L001050', 'SELVARAJU P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9790229667', '', '', '0000-00-00'),
(247, 'L001051', 'L001051', 'SENTHILKUMAR M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9944124433', '', 'C-29/32', '0000-00-00'),
(248, 'L001052', 'L001052', 'SETTU S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9894652969', '', '', '0000-00-00'),
(249, 'L001053', 'L001053', 'VELUSAMY K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'COIL BUILDUP LINE', '9994387810', '', '', '0000-00-00'),
(250, 'L001054', 'L001054', 'RAVIKUMAR SM', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TIME OFFICE', '8015278047', '', '', '0000-00-00'),
(251, 'L001055', 'L001055', 'JAYAMURUGAN T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9994568097', '', '', '0000-00-00'),
(252, 'L001056', 'L001056', 'KANNAPPAN N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PURCHASE', '9994336734', '', '', '0000-00-00'),
(253, 'L001057', 'L001057', 'MUTHUKUMAR R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'UNIT OFFICE SSP, CHENNAI', '9445400457', '', '', '0000-00-00'),
(254, 'L001058', 'L001058', 'SARASWATHI G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PURCHASE', '9789354464', '', '', '0000-00-00'),
(255, 'L001059', 'L001059', 'ARULMOORTHI S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9994213645', '', 'C-28/10', '0000-00-00'),
(256, 'L001060', 'L001060', 'ASHOK KUMAR D', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'TENSION LEVELER', '9790248208', '', '', '0000-00-00'),
(257, 'L001061', 'L001061', 'AYYAVOO P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9443916543', '', '', '0000-00-00'),
(258, 'L001062', 'L001062', 'BALASUBRAMANI A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9952138840', '', 'C-31/26', '0000-00-00'),
(259, 'L001063', 'L001063', 'CHINNUSAMY K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9790250446', '', 'C-31/34', '0000-00-00'),
(260, 'L001064', 'L001064', 'EMIELANGO RAJAN Y', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9952170976', '', '', '0000-00-00'),
(261, 'L001065', 'L001065', 'GUNASEELAN N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9994375657', '', 'B-27/37', '0000-00-00'),
(262, 'L001066', 'L001066', 'KUMAR A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9894657572', '', 'C-30/19', '0000-00-00'),
(263, 'L001067', 'L001067', 'MADHUKANNAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9944164222', '', '', '0000-00-00'),
(264, 'L001068', 'L001068', 'MATHIYALAGAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9443090933', '', '', '0000-00-00'),
(265, 'L001069', 'L001069', 'MOHAMAD RAFI A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9750427574', '', '', '0000-00-00'),
(266, 'L001070', 'L001070', 'MUBARAK ALI S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9952772697', '', '', '0000-00-00'),
(267, 'L001071', 'L001071', 'MURUGESAN V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '9944403282', '', '', '0000-00-00'),
(268, 'L001072', 'L001072', 'PARANTHAMAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9443328423', '', '', '0000-00-00'),
(269, 'L001073', 'L001073', 'PORMANNAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9597757556', '', '', '0000-00-00'),
(270, 'L001074', 'L001074', 'RAJABOMMANNAN B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9245739337', '', 'C-27/33', '0000-00-00'),
(271, 'L001075', 'L001075', 'RAJESH KANNAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ROLL GRINDING SHOP', '9943257652', '', 'C-29/15', '0000-00-00'),
(272, 'L001076', 'L001076', 'RAMACHANDRAN C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9789778384', '', '', '0000-00-00'),
(273, 'L001077', 'L001077', 'SARAVANAN T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9894037080', '', 'C-29/27', '0000-00-00'),
(274, 'L001078', 'L001078', 'SASIKUMAR K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SLITTING LINE', '8940484929', '', '', '0000-00-00'),
(275, 'L001079', 'L001079', 'SATHYA NARAYANAN V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9443340568', '', 'C-32/27', '0000-00-00'),
(276, 'L001080', 'L001080', 'SELVAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9952311318', '', 'C-30/04', '0000-00-00'),
(277, 'L001081', 'L001081', 'SELVAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9944471567', '', '', '0000-00-00'),
(278, 'L001082', 'L001082', 'SEMBANNAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'Z MILL - 1', '9894383844', '', '', '0000-00-00'),
(279, 'L001083', 'L001083', 'SENTHIL KUMAR M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9894047857', '', '', '0000-00-00'),
(280, 'L001084', 'L001084', 'SENTHIL KUMAR OM', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9842049695', '', '', '0000-00-00'),
(281, 'L001085', 'L001085', 'SHAJI MADHAN P T M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '9994321110', '', 'C 29/01', '0000-00-00'),
(282, 'L001086', 'L001086', 'SHANMUGAM R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9791352519', '', '', '0000-00-00'),
(283, 'L001087', 'L001087', 'THANGAVEL S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9677422729', '', 'C-27/47', '0000-00-00'),
(284, 'L001088', 'L001088', 'VISWANATHAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9626591365', '', '', '0000-00-00'),
(285, 'L001089', 'L001089', 'BALACHANDAR T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9443886723', '', '', '0000-00-00'),
(286, 'L001090', 'L001090', 'CHINNADURAI S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9443308648', '', 'C-29/06', '0000-00-00'),
(287, 'L001091', 'L001091', 'IYAPPAN H', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9442638466', 'hiyappan@sail.in', '', '0000-00-00'),
(288, 'L001092', 'L001092', 'SILAMBANNAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9443823662', '', 'C-27/31', '0000-00-00'),
(289, 'L001093', 'L001093', 'BALACHANDER C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '8056605675', '', '', '0000-00-00'),
(290, 'L001094', 'L001094', 'DURAIRAJU K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9944454550', '', '', '0000-00-00'),
(291, 'L001095', 'L001095', 'GOVINDARAJU P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9894057117', '', 'C-32/33', '0000-00-00'),
(292, 'L001096', 'L001096', 'KADIRVELU K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9443606453', '', '', '0000-00-00'),
(293, 'L001097', 'L001097', 'KRISHNAN S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9894254549', '', '', '0000-00-00'),
(294, 'L001098', 'L001098', 'KRISHNASAMY G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9944940832', '', '', '0000-00-00'),
(295, 'L001099', 'L001099', 'MANOHARAN A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9944108371', '', 'C-04/02', '0000-00-00'),
(296, 'L001100', 'L001100', 'MURUGAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9488421295', '', '', '0000-00-00'),
(297, 'L001101', 'L001101', 'MURUGESAN G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9385239095', 'gmsan@sail.in', '', '0000-00-00'),
(298, 'L001102', 'L001102', 'MURUGESAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9486490779', '', '', '0000-00-00'),
(299, 'L001103', 'L001103', 'PARAMASIVAM A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9894793932', '', '', '0000-00-00'),
(300, 'L001104', 'L001104', 'RAMANATHAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9629495215', '', 'C-27/25', '0000-00-00'),
(301, 'L001105', 'L001105', 'SHANMUGAM P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9894046043', '', '', '0000-00-00'),
(302, 'L001106', 'L001106', 'SIVAKUMARAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9894755657', '', 'C-32/12', '0000-00-00'),
(303, 'L001107', 'L001107', 'THANGADURAI R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9443009477', '', 'C-27/18', '0000-00-00');
  INSERT INTO `users`(`id`, `employeeId`, `password`, `name`, `role`, `createdAt`, `updatedAt`, `department`, `phone`, `email`, `address`, `dateOfJoining`) VALUES
(304, 'L001108', 'L001108', 'THIAGARAJAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'POOLAMPATTY PUMPHOUSE', '8870788957', '', 'C-27/49', '0000-00-00'),
(305, 'L001109', 'L001109', 'MADHESWARAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9385239102', 'madhes@sail.in', '', '0000-00-00'),
(306, 'L001110', 'L001110', 'RAJGANESH NK', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9894054357', '', '', '0000-00-00'),
(307, 'L001111', 'L001111', 'RAMESH M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'ELECTRICAL MAINT. SMS', '9486499956', '', 'C-30/30', '0000-00-00'),
(308, 'L001112', 'L001112', 'SARAVANAN SR', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM OPERATION', '9442190143', 'srs@sail.in', 'C-37/10', '0000-00-00'),
(309, 'L001113', 'L001113', 'RAMESH N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'FINANCE AND ACCOUNTS', '8903492455', '', '', '0000-00-00'),
(310, 'L001114', 'L001114', 'AKRAM BASHA M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9894769292', '', '', '0000-00-00'),
(311, 'L001115', 'L001115', 'DEVARAJAN T', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MECHANICAL MAINT. SMS', '9894943540', '', '', '0000-00-00'),
(312, 'L001116', 'L001116', 'GOPINATH V', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9442980739', '', '', '0000-00-00'),
(313, 'L001117', 'L001117', 'RAMANATHAN K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9442636284', 'ramanath@sail.in', '', '0000-00-00'),
(314, 'L001118', 'L001118', 'SHALAI SHIVAMANI P B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '7373011155', '', '', '0000-00-00'),
(315, 'L001119', 'L001119', 'SARAVANAN B', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9443941659', '', '', '0000-00-00'),
(316, 'L001120', 'L001120', 'SATHYANARAYANAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9443823712', '', '', '0000-00-00'),
(317, 'L001121', 'L001121', 'SENGODAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MECHANICAL MAINT. SMS', '8015027246', '', '', '0000-00-00'),
(318, 'L001122', 'L001122', 'SITHAIYAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MECHANICAL MAINT. SMS', '9443322762', '', '', '0000-00-00'),
(319, 'L001123', 'L001123', 'SURESH M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9944456748', '', '', '0000-00-00'),
(320, 'L001124', 'L001124', 'VINCENT MJ', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9944901023', '', '', '0000-00-00'),
(321, 'L001125', 'L001125', 'ARJUNAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9894914953', '', '', '0000-00-00'),
(322, 'L001126', 'L001126', 'CHINNA ANNAMALAI A', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9894204760', '', '', '0000-00-00'),
(323, 'L001127', 'L001127', 'CHINNANNAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9894066245', '', '', '0000-00-00'),
(324, 'L001128', 'L001128', 'JANARDHANAM M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9751909735', '', '', '0000-00-00'),
(325, 'L001129', 'L001129', 'KUPPUSAMY S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9842239298', '', 'C-27/38', '0000-00-00'),
(326, 'L001130', 'L001130', 'MADHESWARAN I', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9688243882', '', 'C-31/19', '0000-00-00'),
(327, 'L001131', 'L001131', 'MAHALINGAM P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9894042969', '', '', '0000-00-00'),
(328, 'L001132', 'L001132', 'MURUGESAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM ELECTRICAL', '9150494101', '', 'C-29/31', '0000-00-00'),
(329, 'L001133', 'L001133', 'NAGARAJAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED ELECTRICAL MAINTENANCE', '9944472387', '', 'C-32/23', '0000-00-00'),
(330, 'L001134', 'L001134', 'SELVARAJ K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'PROJECT', '9443087726', '', 'C-27/51', '0000-00-00'),
(331, 'L001135', 'L001135', 'KANDASAMY P G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'WS, CM AND PC', '9443029695', '', '', '0000-00-00'),
(332, 'L001136', 'L001136', 'RATHINARAJ P S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9629961061', '', '', '0000-00-00'),
(333, 'L001137', 'L001137', 'BALASUBRAMANIAM N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9944456176', '', '', '0000-00-00'),
(334, 'L001138', 'L001138', 'MADHESH R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'MET. SERVICES', '9443001146', '', 'C-31/36', '0000-00-00'),
(335, 'L001139', 'L001139', 'ARIF R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9092630462', '', 'C-27/10', '0000-00-00'),
(336, 'L001140', 'L001140', 'ASHOKKUMAR K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9443029251', '', '', '0000-00-00'),
(337, 'L001141', 'L001141', 'AYYANAR S', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'SMS COMPLEX', '9944096672', '', '', '0000-00-00'),
(338, 'L001142', 'L001142', 'BOOPATHI P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9715264106', '', '', '0000-00-00'),
(339, 'L001143', 'L001143', 'ILAYARAJA P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9994381828', '', 'C-32/34', '0000-00-00'),
(340, 'L001144', 'L001144', 'JAGANATHAN C', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM MECHANICAL', '9894374119', '', '', '0000-00-00'),
(341, 'L001146', 'L001146', 'KIRUBA N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'VIGILANCE', '9894624040', '', '', '0000-00-00'),
(342, 'L001147', 'L001147', 'KUMAR K', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9788581258', '', '', '0000-00-00'),
(343, 'L001148', 'L001148', 'KUMAR R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9994394564', '', '', '0000-00-00'),
(344, 'L001150', 'L001150', 'MANICKAM MP', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9894244667', '', '', '0000-00-00'),
(345, 'L001151', 'L001151', 'MARIMUTHU M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CENTRALISED MECHANICAL MAINTENANCE', '9488421459', '', '', '0000-00-00'),
(346, 'L001152', 'L001152', 'MUTHUSAMY R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9894671101', '', '', '0000-00-00'),
(347, 'L001153', 'L001153', 'NATARAJAN R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9894016203', '', 'C-31/09', '0000-00-00'),
(348, 'L001154', 'L001154', 'NATESAN N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9442862529', '', '', '0000-00-00'),
(349, 'L001155', 'L001155', 'PALANISAMY S N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9894076854', '', '', '0000-00-00'),
(350, 'L001156', 'L001156', 'PARTHIBAN M', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM MECHANICAL', '9944972125', '', 'C-29/20', '0000-00-00'),
(351, 'L001157', 'L001157', 'PERUMAL G', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9790229540', '', '', '0000-00-00'),
(352, 'L001158', 'L001158', 'PUGALENDHI N', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'CRM ELECTRICAL', '9994385143', '', '', '0000-00-00'),
(353, 'L001159', 'L001159', 'RAMACHANDRAN P', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9443823807', '', 'C-27/48', '0000-00-00'),
(354, 'L001160', 'L001160', 'RAMALINGAM R', 'employee', '0000-00-00 00:00:00', '0000-00-00 00:00:00', 'HRM  OPN', '9443858137', '', '', '0000-00-00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userId` (`userId`),
  ADD KEY `roomId` (`roomId`);

--
-- Indexes for table `meals`
--
ALTER TABLE `meals`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `rooms`
--
ALTER TABLE `rooms`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `number` (`number`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `employeeId` (`employeeId`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `bookings`
--
ALTER TABLE `bookings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `meals`
--
ALTER TABLE `meals`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `rooms`
--
ALTER TABLE `rooms`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=355;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `bookings`
--
ALTER TABLE `bookings`
  ADD CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`roomId`) REFERENCES `rooms` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
