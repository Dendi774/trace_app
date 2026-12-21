CREATE DATABASE  IF NOT EXISTS `traceDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 */;
USE `traceDB`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: gateway01.ap-southeast-1.prod.aws.tidbcloud.com    Database: traceDB
-- ------------------------------------------------------
-- Server version	8.0.11-TiDB-v8.5.3-serverless

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activities`
--

DROP TABLE IF EXISTS `activities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activities` (
  `activity_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `subject_id` int NOT NULL,
  `task_name` varchar(150) NOT NULL,
  `deadline` datetime NOT NULL,
  `status` enum('Pending','Due Soon','Overdue','Completed') NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`activity_id`) /*T![clustered_index] CLUSTERED */,
  KEY `fk_1` (`user_id`),
  KEY `fk_2` (`subject_id`),
  CONSTRAINT `fk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_2` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=150002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activities`
--

LOCK TABLES `activities` WRITE;
/*!40000 ALTER TABLE `activities` DISABLE KEYS */;
INSERT INTO `activities` VALUES (1,1,1,'Assignment 1','2026-11-15 00:00:00','Overdue'),(2,2,2,'Activity 2','2026-11-12 00:00:00','Pending'),(3,3,3,'Project 1','2026-11-13 00:00:00','Pending'),(4,5,4,'Midterm Project','2026-11-18 00:00:00','Pending'),(5,5,5,'Activity 1','2026-11-09 00:00:00','Pending'),(30002,60002,30002,'Assignment 1','2026-12-24 00:00:00','Completed'),(60002,90002,60002,'Activity 1','2026-12-22 00:00:00','Due Soon'),(120005,150002,120002,'Assignment 1','2026-12-20 00:00:00','Due Soon');
/*!40000 ALTER TABLE `activities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subjects`
--

DROP TABLE IF EXISTS `subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subjects` (
  `subject_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `subject_name` varchar(100) NOT NULL,
  PRIMARY KEY (`subject_id`) /*T![clustered_index] CLUSTERED */,
  KEY `fk_1` (`user_id`),
  CONSTRAINT `fk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=150002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subjects`
--

LOCK TABLES `subjects` WRITE;
/*!40000 ALTER TABLE `subjects` DISABLE KEYS */;
INSERT INTO `subjects` VALUES (1,1,'Mathematics'),(2,2,'Literature'),(3,3,'Computer Architecture'),(4,4,'English'),(5,5,'Science'),(30002,60002,'Mathematics'),(60002,90002,'Programming'),(120002,150002,'Mathematics');
/*!40000 ALTER TABLE `subjects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  PRIMARY KEY (`user_id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=180002;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'John_Doe','$2b$10$ph6spAykuWcs1mVtNG.cuu2jdfXQo9imXH4IU.1fKMMHNYD4DG71K'),(2,'jane_smith','$2b$10$ph6spAykuWcs1mVtNG.cuu2jdfXQo9imXH4IU.1fKMMHNYD4DG71K'),(3,'michael_reyes','$2b$10$ph6spAykuWcs1mVtNG.cuu2jdfXQo9imXH4IU.1fKMMHNYD4DG71K'),(4,'sarah_cruz','$2b$10$ph6spAykuWcs1mVtNG.cuu2jdfXQo9imXH4IU.1fKMMHNYD4DG71K'),(5,'david_garcia','$2b$10$ph6spAykuWcs1mVtNG.cuu2jdfXQo9imXH4IU.1fKMMHNYD4DG71K'),(30002,'ronnieTabianoJrGabuat','$2b$10$CHqLCcBn1Odl8z29afs37O1pubkMK3SnbJG4pNdFM9um.B8TOhw2K'),(60002,'denmark','$2b$10$SXjUmQEQtjJQvHkLok428eC8Gl6e6b9BwGoLCmWIYfz25MI.YXqva'),(60003,'denmark2','$2b$10$AElSiEcLj6WMfLjJHZQdWO9l8thINiHnCL2j8TTk7E/BCXDkYpc5S'),(90002,'antonneth123','$2b$10$yRNOHp14rDIgZaaMStEkvulbN0XYmf6R92l.ExEAdLPwtmA0WT4gG'),(150002,'ronnie','$2b$10$4RANYWEbTlnpEmrUdZ7/3eWqBwzMLJH9yjucjyN1OLVVr8fhUSJCW');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-21  9:00:20
