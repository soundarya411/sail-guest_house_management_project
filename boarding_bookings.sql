-- --------------------------------------------------------
-- Boarding Bookings Table
-- Run this in phpMyAdmin on the sail_guesthouse database
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `boarding_bookings` (
  `id`              int(11)        NOT NULL AUTO_INCREMENT,
  `guest_name`      varchar(150)   NOT NULL,
  `guest_id`        varchar(100)   NOT NULL,
  `mobile_number`   varchar(20)    NOT NULL,
  `address`         text           NOT NULL,
  `meal_items`      text           NOT NULL COMMENT 'JSON array of selected meals with name, basePrice, gstAmount, total',
  `subtotal`        decimal(10,2)  NOT NULL DEFAULT 0.00,
  `gst_total`       decimal(10,2)  NOT NULL DEFAULT 0.00,
  `total_amount`    decimal(10,2)  NOT NULL DEFAULT 0.00,
  `payment_method`  enum('cash','card') NOT NULL DEFAULT 'cash',
  `status`          enum('confirmed','cancelled') NOT NULL DEFAULT 'confirmed',
  `booked_at`       timestamp      NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
