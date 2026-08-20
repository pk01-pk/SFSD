const success = (res, data = {}, message = 'Success', status = 200) =>
  res.status(status).json({ success: true, message, ...data });

const error = (res, message = 'Error', status = 400, errors = null) =>
  res.status(status).json({ success: false, message, ...(errors && { errors }) });

const paginate = (res, rows, total, page, limit, message = 'Success') =>
  res.status(200).json({
    success: true,
    message,
    data: rows,
    pagination: {
      total,
      page:  parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit)
    }
  });

module.exports = { success, error, paginate };